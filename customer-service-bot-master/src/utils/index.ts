import crypto from 'crypto';
import qs from 'qs';
export function isArray(val): boolean {
    return Object.prototype.toString.call(val) === '[object Array]';
}
export function isObject(val): boolean {
    return Object.prototype.toString.call(val) === '[object Object]';
}
export function isString(val): boolean {
    return Object.prototype.toString.call(val) === '[object String]';
}

export const isNullOrUndefined = (value: any) => {
    return value === undefined || value === null;
};

export const isSSR = (function () {
    try {
        return !(typeof window !== 'undefined' && document !== undefined);
    } catch (e) {
        return true;
    }
})();

export const getErrorText = (err: any, def = ''): any => {
    const msg: string = typeof err === 'string' ? err : err?.response?.data?.message || err?.response?.message || err?.message || def;
    msg && console.error('error =>', msg);
    return msg;
};

/* hash string */
export const hashStr = (str: string) => {
    return crypto.createHash('sha256').update(str).digest('hex');
};

export const getFileType = (currentFile: File) => {
    if (!currentFile) return '';

    const arr = currentFile.name.split('.');
    return arr[arr.length - 1];
};

export const getFileExt = (fileName: string) => {
    if (!fileName || typeof fileName !== 'string') return '';
    const arr = fileName.split('.');
    return arr.length > 1 ? arr[arr.length - 1].toLowerCase() : '';
};

export const getFileSize = (size: number, isUnit = true) => {
    if (size / 1024 < 10) return `${(size / 1024).toFixed(2)}${isUnit ? 'KB' : ''}`;

    return `${(size / 1024 / 1024).toFixed(2)}${isUnit ? 'MB' : ''}`;
};

export function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        // 创建一个新的 FileReader 对象
        const reader = new FileReader();
        // 读取 File 对象
        reader.readAsDataURL(file);
        // 加载完成后
        reader.onload = function () {
            // 将读取的数据转换为 base64 编码的字符串
            const base64data = reader.result as string;
            const base64String = base64data.split(',')[1];
            // 解析为 Promise 对象，并返回 base64 编码的字符串
            resolve(base64String);
        };

        // 加载失败时
        reader.onerror = function () {
            reject(new Error('Failed to load file'));
        };
    });
}

export async function asyncSafeRun<T = any>(fn: Promise<T>): Promise<[Error] | [null, T]> {
    try {
        return [null, await fn];
    } catch (e) {
        if (e instanceof Error) return [e];
        return [new Error('unknown error')];
    }
}

export const getUrlParam = (paramName: string): string => {
    if (typeof window === 'undefined') return '';

    try {
        const params = qs.parse(window.location.search, { ignoreQueryPrefix: true });
        return (params[paramName] as string) || '';
    } catch (err) {
        console.error(`[utils - getUrlParam] - Failed to get param ${paramName}:`, err);
        return '';
    }
};

/**
 * 获取URL参数
 * @param {string} [url] - 可选的URL字符串，如果不传则使用当前页面URL
 * @returns {Record<string, string>} 参数对象
 * @example
 * // 从当前URL获取参数
 * const params = getUrlParams();
 *
 * // 从指定URL获取参数
 * const params = getUrlParams('https://example.com?foo=bar&id=123');
 */
export const getUrlParams = (url?: string): Record<string, string> => {
    try {
        let searchString = '';

        if (url) {
            // 如果提供了URL，从中提取search部分
            const urlObj = new URL(url);
            searchString = urlObj.search;
        } else if (typeof window !== 'undefined') {
            // 如果在浏览器环境且没有提供URL，使用当前location
            searchString = window.location.search;
        } else {
            // 如果在服务器端且没有提供URL，返回空对象
            return {};
        }

        const params = qs.parse(searchString, {
            ignoreQueryPrefix: true,
        });

        // 将所有值转换为字符串，过滤掉undefined和null
        return Object.keys(params).reduce((acc, key) => {
            const value = params[key];
            if (value != null) {
                // 确保值是字符串或字符串数组，然后再处理
                const strValue = typeof value === 'object' ? String(Array.isArray(value) ? value[0] : value) : String(value);
                acc[key] = strValue;
            }
            return acc;
        }, {} as Record<string, string>);
    } catch (err) {
        console.error('[utils - getUrlParams] - Failed to parse URL params:', err);
        return {};
    }
};

// 下载 blob 文件
export const downloadBlob = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
};
