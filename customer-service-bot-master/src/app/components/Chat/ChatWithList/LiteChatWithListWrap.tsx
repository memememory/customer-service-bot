'use client';

import { FC, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMount } from 'ahooks';
import { Message } from '@arco-design/web-react';
import { isMobile } from 'react-device-detect';
import { InstalledApp } from '@/types/share';
import useBreakpoints, { MediaType } from '@/hooks/useBreakpoints';
import { useThemeContext } from '../EmbeddedChatBot/theme/theme-context';
import { useChatWithList } from './hooks';
import { ChatWithListContext, useChatWithListContext } from './Context';
import AppUnavailable from '../../Widget/AppUnavailable';
import { checkOrSetAuthToken } from '@/common/auth';
import Sidebar from './Sidebar';
import HeaderInMobile from './HeaderInMobile';
import classNames from '@/utils/classnames';
import ConfigPanel from './ConfigPanel';
import Loading from '../../Widget/Loading';
import LiteChatWrapper from './ChatWrapper/LiteChatWrapper';

type ChatWithListProps = {
    className?: string;
};
const ChatWithList: FC<ChatWithListProps> = ({ className }) => {
    const {
        appInfoError,
        appData,
        appInfoLoading,
        appPrevChatList,
        showConfigPanelBeforeChat,
        appMessageListLoading,
        chatShouldReloadKey,
        themeBuilder,
    } = useChatWithListContext();
    const chatReady = !showConfigPanelBeforeChat || !!appPrevChatList.length;

    const customConfig = appData?.custom_config;
    const site = appData?.site;

    useEffect(() => {
        themeBuilder?.buildTheme(site?.chat_color_theme, site?.chat_color_theme_inverted);
        if (site) {
            // 统一使用 site.title 作为文档标题，移除硬编码的品牌信息
            document.title = `${site.title}`;
        }
    }, [site, customConfig, themeBuilder]);

    return (
        <div className={classNames('h-full flex bg-white', className, isMobile && 'flex-col')}>
            {!isMobile && <Sidebar />}
            {isMobile && <HeaderInMobile />}
            <div
                className={classNames(
                    'grow overflow-hidden',
                    showConfigPanelBeforeChat && !appPrevChatList.length && 'flex items-center justify-center'
                )}
            >
                {showConfigPanelBeforeChat && !appMessageListLoading && !appPrevChatList.length && (
                    <div className={`flex w-full items-center justify-center h-full ${isMobile && 'px-4'}`}>
                        <ConfigPanel />
                    </div>
                )}
                {appMessageListLoading && chatReady && <Loading />}
                {chatReady && !appMessageListLoading && <LiteChatWrapper key={chatShouldReloadKey} />}
            </div>
        </div>
    );
};

export type ChatWithListWrapProps = {
    installedAppInfo?: InstalledApp;
    className?: string;
};

const ChatWithListWrap: FC<ChatWithListWrapProps> = ({ installedAppInfo, className }) => {
    const themeBuilder = useThemeContext();
    const [feedbackClickCount, setFeedbackClickCount] = useState(0); // 新增状态记录点击次数
    const {
        appId,
        appData,
        appParams,
        appInfoLoading,
        isInstalledApp,
        chatShouldReloadKey,
        currentConversationId,
        currentConversationItem,
        changeConversationIdInfo,
        newConversationId,
        setNewConversationId,
        pinnedConversationList,
        conversationList,

        appPrevChatList,
        appMessageListLoading,

        inputsForms,
        newConversationInputs,
        handleNewConversationInputsChange,
        checkInputsRequired,
        showConfigPanelBeforeChat,
        setShowConfigPanelBeforeChat,
        showNewConversationItemInList,
        setShowNewConversationItemInList,
        handleStartChat,
        handleNewConversation,
        handleNewConversationCompleted,
        handleChangeConversation,
        handlePinConversation,
        handleUnpinConversation,
        handleDeleteConversation,
        handleRenameConversation,
        renameConversationLoading,
        handleFeedback: originalHandleFeedback,
        currentChatInstanceRef,
    } = useChatWithList(installedAppInfo);

    const handleFeedback = async (messageId: string, feedback: any) => {
        if (feedback.rating == 'dislike') {
            setFeedbackClickCount((prevCount) => prevCount + 1); // 更新点击次数
            if (feedbackClickCount > 3) {
                Message.error('您可以输入转人工，接入人工坐席');
            }
        }

        await originalHandleFeedback(messageId, feedback);
    };
    return (
        <ChatWithListContext.Provider
            value={{
                appInfoLoading,
                appData,
                appParams,
                appMessageListLoading,
                currentConversationId,
                currentConversationItem,
                appPrevChatList,
                pinnedConversationList,
                conversationList,
                showConfigPanelBeforeChat,
                newConversationInputs,
                handleNewConversationInputsChange,
                inputsForms,
                handleNewConversation,
                handleStartChat,
                handleChangeConversation,
                handlePinConversation,
                handleUnpinConversation,
                handleDeleteConversation,
                handleRenameConversation,
                renameConversationLoading,
                handleNewConversationCompleted,
                chatShouldReloadKey,
                isMobile,
                isInstalledApp,
                appId,
                handleFeedback,
                currentChatInstanceRef,
                themeBuilder,
            }}
        >
            <ChatWithList className={className} />
        </ChatWithListContext.Provider>
    );
};

export default function ChatWithListWrapWithCheckToken({ installedAppInfo, className }: ChatWithListWrapProps) {
    const router = useRouter();
    const [initialized, setInitialized] = useState(false);
    const [appUnavailable, setAppUnavailable] = useState<boolean>(false);
    const [isUnknownReason, setIsUnknownReason] = useState<boolean>(false);

    useMount(async () => {
        if (!initialized) {
            if (!installedAppInfo) {
                try {
                    const isPassed = await checkOrSetAuthToken();
                    if (!isPassed) {
                        router.replace('/login');
                    }
                } catch (e: any) {
                    if (e.status === 404) {
                        setAppUnavailable(true);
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

    return <ChatWithListWrap installedAppInfo={installedAppInfo} className={className} />;
}
