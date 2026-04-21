'use client';
import type { FC } from 'react';
import { useUnmount } from 'ahooks';
import React, { useEffect, createContext, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import useRequest from '@/hooks/useRequest';
import { fetchAppInfo } from '@/services/app';
import { useAppStore } from '@/stores/app';
import { useShallow } from 'zustand/react/shallow';
import Loading from '@/app/components/Widget/Loading';
import PageContent from '@/app/components/CommonLayout/PageContent';
import DetailNav from './DetailNav';
import { ChatDataContext } from './chatDataContext';
import { useTranslation } from 'react-i18next';
import AppHeader from '@/app/components/App/AppHeader';

export type IAppDetailLayoutProps = {
    children: React.ReactNode;
};

const AppDetailLayout: FC<IAppDetailLayoutProps> = ({ children }) => {
    const router = useRouter();
    const appId = useSearchParams().get('appId');
    const { t } = useTranslation();
    const [appName, setAppName] = useState('');
    const [botId, setBotId] = useState('');
    const [saveApp, setSaveApp] = useState(null); // 添加saveApp状态

    const { appDetail, setAppDetail, setAppSiderbarExpand } = useAppStore(
        useShallow((state) => ({
            appDetail: state.appDetail,
            setAppDetail: state.setAppDetail,
            setAppSiderbarExpand: state.setAppSiderbarExpand,
        }))
    );

    const [navigation, setNavigation] = useState<
        Array<{
            name: string;
            href: string;
            value: string;
        }>
    >([]);

    const getNavigation = useCallback((appId: string) => {
        const navs = [
            {
                name: t('appDebug.orchestrate'),
                href: `/app/workFlow?appId=${appId}`,
                value: 'workFlow',
            },
            {
                name: t('appLog.title'),
                href: `/app/debugLog?appId=${appId}`,
                value: 'debugLog',
            },
            {
                name: t('appAnnotation.title'),
                href: `/app/mark?appId=${appId}`,
                value: 'mark',
            },
        ];
        return navs;
    }, []);

    const { runAsync: fetchAppDetail } = useRequest(fetchAppInfo);

    useEffect(() => {
        setAppDetail();
        setNavigation(getNavigation(appId));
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

    // 更新appDetail的方法
    const updateAppDetail = useCallback(
        (newAppDetail) => {
            setAppDetail(newAppDetail);
            setAppName(newAppDetail.name);
            setBotId(newAppDetail.id);
        },
        [setAppDetail]
    );

    if (!appDetail) {
        return (
            <div className="flex h-full items-center justify-center rounded-[10px] bg-white">
                <Loading />
            </div>
        );
    }
    const handleSaveApp = (data) => {
        setSaveApp(data);
    };
    const updateSaveApp = () => setSaveApp(false);
    return (
        <ChatDataContext.Provider value={{ appName, botId, appDetail, saveApp, updateAppDetail, updateSaveApp }}>
            <PageContent className="pb-4 bg-gray-75 ">
                <AppHeader navigation={navigation} onSave={handleSaveApp} />
                <div className=" px-4 pt-4 h-full overflow-y-hidden">{children}</div>
            </PageContent>
        </ChatDataContext.Provider>
    );
};

export default AppDetailLayout;
