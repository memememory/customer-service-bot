'use client';
import type { FC } from 'react';
import { useUnmount } from 'ahooks';
import React, { useEffect, cloneElement, createContext, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import useRequest from '@/hooks/useRequest';
import { fetchAppInfo } from '@/services/app';
import { useAppStore } from '@/stores/app';
import { useShallow } from 'zustand/react/shallow';
import Loading from '@/app/components/Widget/Loading';
import PageContent from '@/app/components/CommonLayout/PageContent';
import DetailNav from './DetailNav';
import { ChatDataContext } from './chatDataContext'; //

export type IAppDetailLayoutProps = {
    children: React.ReactNode;
};

const AppDetailLayout: FC<IAppDetailLayoutProps> = ({ children }) => {
    const router = useRouter();
    const appId = useSearchParams().get('appId');
    const [appName, setAppName] = useState('');
    const [botId, setBotId] = useState('');
    const { appDetail, setAppDetail, setAppSiderbarExpand } = useAppStore(
        useShallow((state:any) => ({
            appDetail: state.appDetail,
            setAppDetail: state.setAppDetail,
            setAppSiderbarExpand: state.setAppSiderbarExpand,
        }))
    );

    const { runAsync: fetchAppDetail } = useRequest(fetchAppInfo);

    useEffect(() => {
        setAppDetail();
        fetchAppDetail({ appId })
            .then((res) => {
                setAppName(res.name);
                setBotId(res.id);
                setAppDetail({ ...res, enable_sso: false });
            })
            .catch((e: any) => {
                if (e.status === 404) {
                    router.replace('/app/list');
                }
            });
    }, [appId]);

    useUnmount(() => {
        setAppDetail();
    });

    if (!appDetail) {
        return (
            <div className="flex h-full items-center justify-center rounded-[10px] bg-white">
                <Loading />
            </div>
        );
    }

    return (
        <ChatDataContext.Provider value={{ appName, botId }}>
            <PageContent className="px-6 pt-6">
                <DetailNav />
                {children}
            </PageContent>
        </ChatDataContext.Provider>
    );
};

export default AppDetailLayout;
