'use client';

import type { FC } from 'react';
import React, { useEffect, useState } from 'react';
import { ConfigProvider } from '@arco-design/web-react';
import enUS from '@arco-design/web-react/es/locale/en-US';
import zhCN from '@arco-design/web-react/es/locale/zh-CN';
import zhHK from '@arco-design/web-react/es/locale/zh-HK';

import { changeLanguage } from '@/i18n/i18n-config';
import I18nContext, { useI18n } from '@/context/i18n';
import type { Locale } from '@/i18n';
import { setLocaleOnClient, getLocaleOnClient } from '@/i18n';

export type II18nProps = {
    // locale: Locale
    children: React.ReactNode;
};
const I18n: FC<II18nProps> = ({
    // locale,
    children,
}) => {
    // const { locale } = useI18n();
    const locale = getLocaleOnClient();
    console.log('--------------------I18n1----------------------', locale);
    const [initialRenderComplete, setInitialRenderComplete] = useState<boolean>(false);

    useEffect(() => {
        changeLanguage(locale);
        setInitialRenderComplete(true);
    }, [locale]);

    if (!initialRenderComplete) return <></>;

    return (
        <ConfigProvider locale={locale === 'zh-CN' ? zhCN : locale === 'zh-HK' ? zhHK : enUS}>
            <I18nContext.Provider
                value={{
                    locale,
                    i18n: {},
                    setLocaleOnClient,
                }}
            >
                {children}
            </I18nContext.Provider>
        </ConfigProvider>
    );
};
export default I18n;
