'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMount } from 'ahooks';
import ASRView from '@/app/components/App/WorkFlow/DebugView/ASRView';
import { useAppStore } from '@/stores/app';
import { useShallow } from 'zustand/react/shallow';
import { ChatDataContext } from '@/app/(workSpaceLayout)/app/(appDetailLayout)/chatDataContext';
import { EventEmitterContextProvider } from '@/context/EventEmitter';
import { Message } from '@arco-design/web-react';
import { fetchAppInfo } from '@/services/app';
import useRequest from '@/hooks/useRequest';
import Loading from '@/app/components/Widget/Loading';
import type { InstalledApp } from '@/types/share';
import { checkOrSetAuthToken } from '@/common/auth';
import AppUnavailable from '@/app/components/Widget/AppUnavailable';

const VoicePage = ({ installedAppInfo }: { installedAppInfo?: InstalledApp }) => {
    const router = useRouter();
    const appId = useSearchParams().get('appId');

    const { appDetail, setAppDetail } = useAppStore(
        useShallow((state) => ({
            appDetail: state.appDetail,
            setAppDetail: state.setAppDetail,
        }))
    );
    const { runAsync: fetchAppDetail } = useRequest(fetchAppInfo);

    const contextValue = {
        appName: appDetail?.name || '',
        botId: appDetail?.id || '',
        appDetail: appDetail || {},
        saveApp: null,
        updateAppDetail: () => {},
        updateSaveApp: () => {},
    };

    useEffect(() => {
        const handleResize = () => {
            const isMobile = window.innerWidth < 768;
            document.documentElement.setAttribute('data-device', isMobile ? 'mobile' : 'desktop');
        };

        handleResize();
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const [initialized, setInitialized] = useState(false);
    const [appUnavailable, setAppUnavailable] = useState<boolean>(false);
    const [isUnknownReason, setIsUnknownReason] = useState<boolean>(false);
    useMount(async () => {
        if (!initialized) {
            if (!installedAppInfo && appId) {
                try {
                    const isPassed = await checkOrSetAuthToken();
                    if (!isPassed) {
                        router.replace('/login');
                        return;
                    }
                    const res = await fetchAppDetail({ appId });
                    setAppDetail({ ...res, enable_sso: false });
                } catch (e: any) {
                    console.error('Failed to load app info:', e.message);
                    if (e.status === 404) {
                        setAppUnavailable(true);
                        Message.error('Failed to load app info');
                    } else {
                        setIsUnknownReason(true);
                        setAppUnavailable(true);
                    }
                }
            }
            setInitialized(true);
        }
    });

    if (!initialized) return null;
    if (appUnavailable) return <AppUnavailable isUnknownReason={isUnknownReason} />;

    if (!appDetail) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loading />
            </div>
        );
    }

    return (
        <EventEmitterContextProvider>
            <ChatDataContext.Provider value={contextValue}>
                <div className="w-full h-full px-4 bg-white">
                    <ASRView appDetail={appDetail} bubbleListStyle={{ height: 'calc(100vh - 116px - 48px)' }} />
                </div>
            </ChatDataContext.Provider>
        </EventEmitterContextProvider>
    );
};

export default VoicePage;
