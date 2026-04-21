import { useEffect, useMemo } from 'react';
import useRequest from '@/hooks/useRequest';
import { fetchMessageList } from '@/services/share';
import { getPrevChatList } from '../../utils';

export default function useMessageList(currentConversationId: string, chatShouldReloadKey: string) {
    const {
        data: appMessageListData,
        loading: appMessageListLoading,
        runAsync: getMessageList,
    } = useRequest(fetchMessageList, {
        defaultParams: [{ conversationId: currentConversationId, limit: 100 }],
    });

    const appPrevChatList = useMemo(
        () => (currentConversationId && appMessageListData?.list.length ? getPrevChatList(appMessageListData.list) : []),
        [appMessageListData, currentConversationId]
    );

    useEffect(() => {
        if (currentConversationId) {
            getMessageList({ conversationId: currentConversationId, limit: 100 });
        }
    }, [chatShouldReloadKey]);

    return {
        appPrevChatList,
        appMessageListLoading,
    };
}
