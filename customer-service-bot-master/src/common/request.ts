import axios, { Method, InternalAxiosRequestConfig, AxiosResponse, AxiosProgressEvent, AxiosHeaders } from 'axios';
import { Message } from '@arco-design/web-react';
import { createCommonHeaders } from '@/common/auth';

interface ConfigType {
    headers?: AxiosHeaders;
    timeout?: number;
    onUploadProgress?: (progressEvent: AxiosProgressEvent) => void;
    cancelToken?: AbortController;
    maxQuantity?: number; // 最大并发请求数，通常用于取消旧请求
    withCredentials?: boolean;
    responseType?: 'json' | 'blob';
    silent?: boolean;
    getAbortController?: (controller: AbortController) => void;
}

export interface ResponseDataType {
    code: number;
    message: string;
    data: any;
}

const maxQuantityMap: Record<
    string,
    {
        amount: number;
        sign: AbortController;
    }
> = {};

function checkMaxQuantity({ url, maxQuantity }: { url: string; maxQuantity?: number }) {
    if (maxQuantity) {
        const item = maxQuantityMap[url];
        const controller = new AbortController();

        if (item) {
            if (item.amount >= maxQuantity) {
                item.sign?.abort?.();
                maxQuantityMap[url] = {
                    amount: 1,
                    sign: controller,
                };
            } else {
                item.amount++;
            }
        } else {
            maxQuantityMap[url] = {
                amount: 1,
                sign: controller,
            };
        }
        return controller;
    }
}

/**
 * 响应数据检查
 */
function checkResponse(res: ResponseDataType) {
    if (res === undefined) {
        console.error('[request.ts - checkResponse] response error:', res, 'data is empty');
        return Promise.reject('服务器异常');
    } else if (res.code !== 0) {
        return Promise.reject(res);
    }
    return res.data;
}

function handleResError(err: any, silent = false, url?: string) {
    // 始终输出控制台日志，方便调试
    console.error('[request.ts - handleResponseError] response error:', err, url ? `URL: ${url}` : '');

    if (!err) {
        return Promise.reject({ message: 'Request Error' });
    }

    // 处理401未授权错误
    if (err?.response?.status === 401) {
        window.location.href = `${process.env.NEXT_PUBLIC_APP_BASE_URL}/login`;
        return Promise.reject({ message: '请先登录' });
    }

    const message = err?.response?.data?.message || err?.message || 'Request Error, please try again later.';

    if (typeof err === 'string') {
        return Promise.reject({ message: err });
    }

    if (err?.response?.data) {
        return Promise.reject(err.response.data);
    }

    // 只在非静默模式下显示界面错误提示
    // 但如果是 404 错误且 URL 是 /provider_model/default_model，则不弹窗
    if (!silent) {
        const is404DefaultModel = err?.response?.data?.code === 404 || (err?.code === 404 && url?.includes('provider_model/default_model'));
        if (!is404DefaultModel) {
            Message.error(message);
        }
    }
    return Promise.reject(err);
}

/**
 * 请求拦截器
 */
function requestInterceptor(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    if (config.headers) {
    }

    return config;
}

/**
 * 响应成功处理
 */
function responseSuccess(response: AxiosResponse<ResponseDataType>) {
    return response;
}

// 创建axios实例
const instance = axios.create({
    timeout: 1000 * 30, // 设置超时时间
    headers: {
        'content-type': 'application/json',
    },
});

/* 请求拦截 */
instance.interceptors.request.use(requestInterceptor, (err) => Promise.reject(err));
/* 响应拦截 */
instance.interceptors.response.use(responseSuccess, (err) => Promise.reject(err));

function request(
    url: string,
    data: any,
    { cancelToken, maxQuantity, withCredentials, getAbortController, ...config }: ConfigType,
    method: Method
): any {
    const headers = new AxiosHeaders({
        ...config.headers,
        ...createCommonHeaders(),
    });
    config.headers = headers;

    const controller = checkMaxQuantity({ url, maxQuantity });
    getAbortController?.(controller);

    return instance
        .request({
            baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
            url,
            method,
            data: ['POST', 'PUT', 'PATCH'].includes(method) ? data : null,
            params: !['POST', 'PUT', 'PATCH'].includes(method) ? data : null,
            signal: cancelToken?.signal ?? controller?.signal,
            withCredentials,
            ...config, // 其他自定义配置
        })
        .then((res) => {
            // 处理文件流响应
            if (config.responseType === 'blob') {
                return res.data;
            }
            return checkResponse(res.data);
        })
        .catch((err) => handleResError(err, config.silent, url))
        .finally(() => {
            // 在这里可以处理请求完成后的操作
        });
}

/**
 * api请求方式
 * @param {String} url
 * @param {Any} params
 * @param {Object} config
 * @returns
 */
export function GET<T = undefined>(url: string, params = {}, config: ConfigType = {}): Promise<T> {
    return request(url, params, config, 'GET');
}

export function POST<T = undefined>(url: string, data = {}, config: ConfigType = {}): Promise<T> {
    return request(url, data, config, 'POST');
}

export function PUT<T = undefined>(url: string, data = {}, config: ConfigType = {}): Promise<T> {
    return request(url, data, config, 'PUT');
}

export function PATCH<T = undefined>(url: string, data = {}, config: ConfigType = {}): Promise<T> {
    return request(url, data, config, 'PATCH');
}

export function DELETE<T = undefined>(url: string, data = {}, config: ConfigType = {}): Promise<T> {
    return request(url, data, config, 'DELETE');
}
