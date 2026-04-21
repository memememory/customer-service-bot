import { useMemo, useCallback, useState, useEffect, MutableRefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocalStorageState } from 'ahooks';
import { produce } from 'immer';
import { Message } from '@arco-design/web-react';
import useRequest from '@/hooks/useRequest';
import { fetchConversationList, generationConversationName, pinConversation, deleteConversation, renameConversation } from '@/services/share';
import { CONVERSATION_ID_INFO } from '@/app/components/Chat/constants';
import useInputsForms from './useInputsForms';
import { ConversationItem } from '@/types/share';

export type ChatInstanceRefType = {
    handleStop: () => void;
};

type UseConversationType = {
    appId: string;
    isInstalledApp: boolean;
    currentChatInstanceRef: MutableRefObject<ChatInstanceRefType>;
    setShowConfigPanelBeforeChat: (value: boolean) => void;
};

export default function useConversation({ appId, currentChatInstanceRef, setShowConfigPanelBeforeChat, isInstalledApp }: UseConversationType) {
    const { t } = useTranslation();

    const { inputsForms, newConversationInputs, handleNewConversationInputsChange, checkInputsRequired } = useInputsForms();

    const [conversationIdInfo, setConversationIdInfo] = useLocalStorageState<Record<string, string>>(CONVERSATION_ID_INFO, {
        defaultValue: {},
    });
    const currentConversationId = useMemo(() => conversationIdInfo[appId || ''] || '', [conversationIdInfo, appId]);
    const changeConversationIdInfo = useCallback(
        (conversationId: string) => {
            if (appId) {
                setConversationIdInfo((prev) => ({ ...prev, [appId || '']: conversationId }));
            }
        },
        [appId, conversationIdInfo, setConversationIdInfo]
    );

    const [newConversationId, setNewConversationId] = useState('');
    const chatShouldReloadKey = useMemo(() => {
        if (currentConversationId === newConversationId) return '';

        return currentConversationId;
    }, [currentConversationId, newConversationId]);

    // 置顶会话列表
    const { data: appPinnedConversationData, refreshAsync: mutateAppPinnedConversationList } = useRequest(fetchConversationList, {
        defaultParams: [{ limit: 20, pinned: true }],
        manual: false,
    });
    const pinnedConversationList = useMemo(() => {
        return appPinnedConversationData?.list || [];
    }, [appPinnedConversationData]);

    // 会话列表
    const {
        data: appConversationList,
        loading: appConversationListLoading,
        refreshAsync: mutateAppConversationList,
    } = useRequest(fetchConversationList, {
        defaultParams: [{ limit: 20, pinned: false }],
        manual: false,
        refreshOnWindowFocus: true,
    });

    const [showNewConversationItemInList, setShowNewConversationItemInList] = useState(false);

    const [originConversationList, setOriginConversationList] = useState<ConversationItem[]>([]);
    useEffect(() => {
        if (appConversationList?.list && !appConversationListLoading) {
            setOriginConversationList(appConversationList?.list);
        }
    }, [appConversationList, appConversationListLoading]);

    const conversationList = useMemo(() => {
        const data = originConversationList.slice();

        // 首次聊天时，创建默认会话
        // if (showNewConversationItemInList && !data.length) {
        if (showNewConversationItemInList && data[0]?.conversation_id !== '') {
            data.unshift({
                conversation_id: '',
                name: t('share.chat.newChatDefaultName'),
                inputs: {},
                introduction: '',
            });
        }
        return data;
    }, [originConversationList, showNewConversationItemInList, t]);

    // 更新新会话名称
    const { data: newConversationInfo } = useRequest(generationConversationName);
    useEffect(() => {
        if (newConversationInfo) {
            setOriginConversationList(
                produce((draft) => {
                    const index = draft.findIndex((item) => item.conversation_id === newConversationInfo.conversation_id);

                    if (index > -1) {
                        draft[index] = newConversationInfo;
                    } else {
                        draft.unshift(newConversationInfo);
                    }
                })
            );
        }
    }, [newConversationInfo]);

    // 更新会话列表
    const handleUpdateConversationList = useCallback(() => {
        mutateAppConversationList();
        mutateAppPinnedConversationList();
    }, [mutateAppConversationList, mutateAppPinnedConversationList]);

    // 开启聊天
    const handleStartChat = useCallback(() => {
        if (checkInputsRequired()) {
            setShowConfigPanelBeforeChat(false);
            setShowNewConversationItemInList(true);
        }
    }, [setShowConfigPanelBeforeChat, setShowNewConversationItemInList, checkInputsRequired]);

    // 当前会话
    const currentConversationItem = useMemo(() => {
        let conversationItem = conversationList.find((item) => item.conversation_id === currentConversationId);

        if (!conversationItem && pinnedConversationList.length) {
            conversationItem = pinnedConversationList.find((item) => item.conversation_id === currentConversationId);
        }

        return conversationItem;
    }, [conversationList, currentConversationId, pinnedConversationList]);

    // 处理会话变换
    const handleChangeConversation = useCallback(
        (conversationId: string) => {
            currentChatInstanceRef.current.handleStop();
            setNewConversationId('');
            changeConversationIdInfo(conversationId);

            if (conversationId === '' && !checkInputsRequired(true)) {
                setShowConfigPanelBeforeChat(true);
            } else {
                setShowConfigPanelBeforeChat(false);
            }
        },
        [changeConversationIdInfo, setNewConversationId, setShowConfigPanelBeforeChat, checkInputsRequired]
    );

    // 处理新会话
    const handleNewConversation = useCallback(() => {
        currentChatInstanceRef.current.handleStop();
        setNewConversationId('');

        if (showNewConversationItemInList) {
            handleChangeConversation('');
        } else if (currentConversationId) {
            changeConversationIdInfo('');
            setShowConfigPanelBeforeChat(true);
            setShowNewConversationItemInList(true);
            handleNewConversationInputsChange({});
        }
    }, [
        handleChangeConversation,
        currentConversationId,
        changeConversationIdInfo,
        setShowConfigPanelBeforeChat,
        setShowNewConversationItemInList,
        showNewConversationItemInList,
        handleNewConversationInputsChange,
    ]);

    // 处理新会话完成
    const handleNewConversationCompleted = useCallback(
        (newConversationId: string) => {
            setNewConversationId(newConversationId);
            changeConversationIdInfo(newConversationId);
            setShowNewConversationItemInList(false);
            mutateAppConversationList();
        },
        [mutateAppConversationList, changeConversationIdInfo]
    );

    // 置顶会话
    const handlePinConversation = useCallback(
        async (conversationId: string) => {
            await pinConversation(conversationId, true);
            Message.success(t('common.api.success'));
            handleUpdateConversationList();
        },
        [appId, t, handleUpdateConversationList]
    );

    // 取消置顶会话
    const handleUnpinConversation = useCallback(
        async (conversationId: string) => {
            await pinConversation(conversationId, false);
            Message.success(t('common.api.success'));
            handleUpdateConversationList();
        },
        [appId, t, handleUpdateConversationList]
    );

    // 删除会话
    const { runAsync: runAsyncDeleteConversation, loading: deleteConversationLoading } = useRequest(deleteConversation, { manual: true });
    const handleDeleteConversation = useCallback(
        async (conversationId: string) => {
            if (deleteConversationLoading) return;
            await runAsyncDeleteConversation(conversationId);
            Message.success(t('common.api.success'));
            if (conversationId === currentConversationId) {
                handleNewConversation();
            }
            handleUpdateConversationList();
        },
        [appId, t, handleUpdateConversationList, handleNewConversation, currentConversationId, deleteConversationLoading]
    );

    // 重命名会话
    const { runAsync: runAsyncRenameConversation, loading: renameConversationLoading } = useRequest(renameConversation, { manual: true });
    const handleRenameConversation = useCallback(
        async (conversationId: string, name: string, { onSuccess }) => {
            await runAsyncRenameConversation(conversationId, name);
            Message.success(t('common.api.success'));
            handleUpdateConversationList();
            onSuccess && onSuccess();
        },
        [appId, t, handleUpdateConversationList, runAsyncRenameConversation]
    );

    return {
        inputsForms,
        newConversationInputs,
        handleNewConversationInputsChange,
        checkInputsRequired,

        // 会话 Id
        currentConversationId,
        changeConversationIdInfo,
        newConversationId,
        setNewConversationId,
        chatShouldReloadKey,

        // 会话列表
        pinnedConversationList,
        appConversationList,
        appConversationListLoading,
        conversationList,

        // 会话信息
        currentConversationItem,
        showNewConversationItemInList,
        setShowNewConversationItemInList,

        // 处理会话
        handleStartChat,
        handleNewConversation,
        handleChangeConversation,
        handleNewConversationCompleted,

        // 操作会话
        handlePinConversation,
        handleUnpinConversation,
        handleDeleteConversation,
        handleRenameConversation,
        renameConversationLoading,
    };
}
