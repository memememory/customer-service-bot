import { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'next/navigation';
import { Message } from '@arco-design/web-react';
import useRequest from '@/hooks/useRequest';
import useInputsForms from './useInputsForms';
import useConversation, { ChatInstanceRefType } from './useConversation';
import useMessageList from './useMessageList';
import type { AppData, InstalledApp } from '@/types/share';
import type { Feedback } from '@/app/components/Chat/types';
import { changeLanguage } from '@/i18n/i18n-config';
import { fetchAppSiteInfo } from '@/services/share';
import { fetchAppParameters, updateFeedback } from '@/services/share';

export const useChatWithList = (installedAppInfo?: InstalledApp) => {
    const { t } = useTranslation();
    const searchParams = useSearchParams();
    const accessToken = searchParams.get('accessToken');

    const isInstalledApp = useMemo(() => !!installedAppInfo, [installedAppInfo]);
    const { data: appInfo, loading: appInfoLoading } = useRequest(() => fetchAppSiteInfo(accessToken), {
        manual: false,
    });

    const appData = useMemo(() => {
        if (isInstalledApp) {
            const { id, app } = installedAppInfo!;
            return {
                bot_id: id,
                site: {
                    title: app.name,
                    icon_type: app.icon_type,
                    icon: app.icon,
                    icon_background: app.icon_background,
                    icon_url: app.icon_url,
                    prompt_public: false,
                    copyright: '',
                    show_workflow_steps: true,
                    use_icon_as_answer_icon: app.use_icon_as_answer_icon,
                },
                plan: 'basic',
            } as AppData;
        }

        return appInfo;
    }, [isInstalledApp, installedAppInfo, appInfo]);
    const appId = useMemo(() => appData?.bot_id, [appData]);

    useEffect(() => {
        if (appData?.site.default_language) {
            changeLanguage(appData.site.default_language);
        }
    }, [appData]);

    // 当前聊天实例
    const currentChatInstanceRef = useRef<ChatInstanceRefType>({ handleStop: () => {} });
    const [showConfigPanelBeforeChat, setShowConfigPanelBeforeChat] = useState(true);

    // const { inputsForms, newConversationInputs, handleNewConversationInputsChange, checkInputsRequired } = useInputsForms();

    const {
        inputsForms,
        newConversationInputs,
        handleNewConversationInputsChange,
        checkInputsRequired,

        currentConversationId,
        currentConversationItem,
        changeConversationIdInfo,
        newConversationId,
        setNewConversationId,
        chatShouldReloadKey,
        showNewConversationItemInList,
        setShowNewConversationItemInList,
        pinnedConversationList,
        conversationList,

        handleStartChat,
        handleChangeConversation,
        handleNewConversation,
        handleNewConversationCompleted,

        handlePinConversation,
        handleUnpinConversation,
        handleDeleteConversation,
        handleRenameConversation,
        renameConversationLoading,
    } = useConversation({ appId, currentChatInstanceRef, setShowConfigPanelBeforeChat, isInstalledApp });

    //获取历史记录
    const { appPrevChatList, appMessageListLoading } = useMessageList(currentConversationId, chatShouldReloadKey);

    const { data: appParams } = useRequest(fetchAppParameters, {
        defaultParams: [{ accessToken }],
        refreshOnWindowFocus: true,
        manual: false,
    });

    // 更新反馈（点赞/点踩）
    const handleFeedback = useCallback(
        async (messageId: string, feedback: Feedback) => {
            await updateFeedback(messageId, feedback.rating);
            Message.success(t('common.api.success'));
        },
        [isInstalledApp, appId, t]
    );

    return {
        appId,
        appData,
        appParams,
        appInfoLoading,
        isInstalledApp,

        inputsForms,
        newConversationInputs,
        handleNewConversationInputsChange,
        checkInputsRequired,

        currentChatInstanceRef,
        showConfigPanelBeforeChat,
        setShowConfigPanelBeforeChat,

        currentConversationId,
        currentConversationItem,
        changeConversationIdInfo,
        newConversationId,
        setNewConversationId,
        chatShouldReloadKey,

        pinnedConversationList,
        conversationList,
        appPrevChatList,
        appMessageListLoading,

        showNewConversationItemInList,
        setShowNewConversationItemInList,

        handleStartChat,
        handleNewConversation,
        handleChangeConversation,
        handleNewConversationCompleted,

        handlePinConversation,
        handleUnpinConversation,
        handleDeleteConversation,
        handleRenameConversation,
        renameConversationLoading,
        handleFeedback,
    };
};
