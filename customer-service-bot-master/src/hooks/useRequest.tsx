import { Message } from '@arco-design/web-react';
import { getErrorText } from '@/utils';
import { useTranslation } from 'next-i18next';
import { useRequest as ahooksUseRequest } from 'ahooks';

type UseRequestFunProps<TData, TParams extends any[]> = Parameters<typeof ahooksUseRequest<TData, TParams>>;

export default function useRequest<TData, TParams extends any[]>(
    server: UseRequestFunProps<TData, TParams>[0],
    options: UseRequestFunProps<TData, TParams>[1] & {
        silent?: boolean;
        errorMessage?: string;
        successMessage?: string | boolean;
    } = {},
    plugin?: UseRequestFunProps<TData, TParams>[2]
) {
    if (!server) {
        return {
            loading: false,
            data: undefined,
            error: undefined,
            params: [],
            run: () => {},
            runAsync: () => Promise.resolve(),
            refresh: () => {},
            refreshAsync: () => Promise.resolve(),
            mutate: () => {},
            cancel: () => {},
        } as ReturnType<typeof ahooksUseRequest<TData, TParams>>;
    }

    const { t } = useTranslation();
    const { silent = true, errorMessage = 'Error', successMessage, ...rest } = options || {};

    const res = ahooksUseRequest<TData, TParams>(
        server,
        {
            manual: true,
            ...rest,
            onError: (err, params) => {
                rest?.onError?.(err, params);
                // 如果是 404 错误且是 default_model 接口，不弹窗
                const is404DefaultModel = (err as any)?.code === 404 || (err as any)?.response?.data?.code === 404;
                if (!silent && errorMessage !== undefined && !is404DefaultModel) {
                    const errText = t(getErrorText(err, errorMessage || '') as any);
                    if (errText) {
                        Message.error(errText);
                    }
                }
            },
            onSuccess: (res, params) => {
                rest?.onSuccess?.(res, params);
                if (successMessage) {
                    Message.success(t(successMessage as any));
                }
            },
        },
        plugin
    );

    return res;
}
