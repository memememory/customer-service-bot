'use client';

import { useEffect, useState, memo, useRef } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button } from '@arco-design/web-react';
import { IconDown, IconLeft, IconEdit, IconSettings } from '@arco-design/web-react/icon';
import Navbar from '@/app/components/Widget/NavbarLink';
import AppPublisher from '@/app/components/App/AppPublisher';
import { useChatDataContext, SAVE_APP_TYPE } from '@/app/(workSpaceLayout)/app/(appDetailLayout)/chatDataContext';
import SystemIcon from '@/assets/logo/system-logo.png';
import Image from 'next/image';
import EditName from '@/app/(workSpaceLayout)/app/(appDetailLayout)/editName';
import AppKeyModal from '@/app/components/App/AppKeyModal';
import AppIframeModal from '@/app/components/App/AppIframeModal';
import AppIcon from '@/app/components/App/AppIcon';
import { useEventEmitterContextContext, EVENT_TYPE } from '@/context/EventEmitter';
import { useInterval } from 'ahooks';
import '@/app/(workSpaceLayout)/app/(appDetailLayout)/index.css';
import { formatLocaleTime } from '@/utils/dayjs';
type NavProps = {
    navigation: Array<{
        name: string;
        href: string;
        value: string;
    }>;
    onSave?: (data?) => void;
};

const AppHeader = ({ navigation, onSave }: NavProps) => {
    const { t } = useTranslation();
    const { appDetail, updateAppDetail } = useChatDataContext();
    const router = useRouter();
    const pathname = usePathname(); // 当前路径（如 "/about"）
    const onPublishApp = () => {
        if (!disabledSave) {
            onSave(SAVE_APP_TYPE.PUBLISH);
        }
    };
    const onSaveApp = (type = SAVE_APP_TYPE.SAVE_COMMON) => {
        if (!disabledSave) {
            onSave(type);
        }
    };

    const [modelConfigRes, setModelConfigRes] = useState(null);
    const backAppList = () => {
        router.replace('/app/list');
    };

    const [editShow, setEditShow] = useState(false);
    const [appKeyModalVisible, setAppKeyModalVisible] = useState(false);
    const [appIframeModalVisible, setAppIframeModalVisible] = useState(false);

    const handleEditSuccess = (updatedAppDetail) => {
        updateAppDetail(updatedAppDetail);
        setEditShow(false);
    };

    const [disabledSave, setDisabledSave] = useState(false);
    const { eventEmitter } = useEventEmitterContextContext();

    eventEmitter.useSubscription((payload: { event: EVENT_TYPE; data: any }) => {
        if (payload.event === EVENT_TYPE.DEBUGGER_VIEW_ASR_RUNNING) {
            setDisabledSave(payload.data.value);
        }
    });

    const clearSaveTimer = useRef<Function>();
    //
    clearSaveTimer.current = useInterval(() => {
        // ASR如果是播放状态，禁止save功能
        onSaveApp(SAVE_APP_TYPE.SAVE_TIMER);
    }, 60 * 1000);
    useEffect(() => {
        return () => {
            clearSaveTimer.current && clearSaveTimer.current();
        };
    }, []);

    return (
        <div className="flex items-center justify-between h-[64px] flex-shrink-0 relative px-4 border-b border-white/30  bg-white/14  backdrop-blur-md">
            <div className="flex items-center">
                <IconLeft className="w-4 h-4 cursor-pointer" onClick={backAppList} />
                <div className="flex items-center cursor-pointer editName" onClick={() => setEditShow(true)}>
                    {/* <div className="rounded-lg w-6 h-6 mr-2 ml-2 overflow-hidden bg-white flex items-center">
                        {appDetail.icon ? (
                            <AppIcon url={appDetail.icon} width={24} height={24} />
                        ) : (
                            <Image src={SystemIcon} alt="logo" width={24} height={24} />
                        )}
                    </div> */}
                    <div className="leading-[24px] text-[16px] mr-2" title={appDetail.name}>
                        {appDetail.name}
                    </div>
                    <IconEdit className="opacity-0 text-gray-500 editName-icon" />
                </div>
            </div>
            <Navbar options={navigation} className="absolute left-1/2 -translate-x-1/2" />
            {pathname === '/app/workFlow' && (
                <div className="flex items-center">
                    <span className="text-gray-400 mr-2">
                        {t('app.lastSavedTime')} {formatLocaleTime(appDetail?.updated_time)}
                    </span>
                    <Button type="outline" className="rounded-lg mr-2 !bg-white" disabled={disabledSave} onClick={() => onSaveApp()}>
                        {t('app.appSave')}
                    </Button>
                    {disabledSave && (
                        // 占位假按钮
                        <Button type="primary" className="rounded-lg w-[80px]" disabled={true}>
                            {t('app.appPublish')}
                            <IconDown />
                        </Button>
                    )}
                    {!disabledSave && (
                        <AppPublisher
                            disabled={disabledSave}
                            onPublish={onPublishApp}
                            onSave={() => onSaveApp()}
                            publishedTime={appDetail?.updated_time}
                            onClickAPI={() => setAppKeyModalVisible(true)}
                            onClickIframe={() => setAppIframeModalVisible(true)}
                            botType={'audio'}
                        />
                    )}
                </div>
            )}
            <EditName
                visible={editShow}
                appDetail={appDetail}
                onClose={() => setEditShow(false)}
                onSuccess={handleEditSuccess} // 传递成功回调
            />

            {appKeyModalVisible && <AppKeyModal visible={appKeyModalVisible} appId={appDetail.id} onClose={() => setAppKeyModalVisible(false)} />}
            {appIframeModalVisible && (
                <AppIframeModal visible={appIframeModalVisible} appId={appDetail.id} onClose={() => setAppIframeModalVisible(false)} />
            )}
        </div>
    );
};

export default memo(AppHeader);
