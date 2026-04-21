// 聊天接口
import { POST, GET, DELETE, PATCH } from '@/common/request';
import type { CommonDataRes, CommonListResponse } from '@/types/common';
import type { ChatConfig } from '@/app/components/Chat/types';
import type { AppData, ConversationItem, VerifyInfoRes, SuggestedQuestionsRes } from '@/types/share';

export const fetchSuggestedQuestions = async (
    { conversationId, workflowId, num = 3 }: { workflowId?: string; conversationId: string; num?: number },
    getAbortController?: (controller: AbortController) => void
) => {
    return GET<SuggestedQuestionsRes>(
        '/web/suggestion/next_questions',
        {
            workflow_id: workflowId,
            conversation_id: conversationId,
            num,
        },
        { getAbortController }
    );
};

export const getUrl = (params) => GET<CommonDataRes>('/bot/url', params);
export const stopChatMessageResponding = (params) => POST<CommonDataRes>('/bot/stop_chat_message_responding', params);

export const fetchAppSiteInfo = (accessToken: string) => GET<AppData>('/site', { access_token: accessToken });

//获取会话聊天记录
// export const fetchMessageList = ({ conversationId, limit, last_id = '' }: { conversationId: string; limit: number; last_id?: string }) =>
//     GET<CommonListResponse>('/web/messages', { conversation_id: conversationId, limit, last_id });
export const fetchMessageList = ({ conversationId, limit, last_id = '' }: { conversationId: string; limit: number; last_id?: string }) =>
    GET<CommonListResponse>('/web/mix_messages', { conversation_id: conversationId, limit, last_id });
// 获取会话列表
export const fetchConversationList = ({ limit = 20, pinned, last_id }: { limit: number; pinned?: boolean; last_id?: string }) =>
    GET<CommonListResponse<ConversationItem>>('/web/conversations', { limit, pinned, last_id });

export const fetchAppParameters = ({ accessToken, groupId }: { accessToken: string; groupId?: string }) =>
    GET<ChatConfig>(`/bot/parameters`, { access_token: accessToken, group_id: groupId });

export const generationConversationName = (conversationId: string) =>
    POST<ConversationItem>('/web/conversation/name', { conversation_id: conversationId, auto_generate: true });

export const pinConversation = (id: string, pinned: boolean) => POST<CommonDataRes>('/web/conversation/pin', { conversation_id: id, pinned });

export const deleteConversation = (id: string) => DELETE<CommonDataRes>('/web/conversation', { conversation_id: id });
export const renameConversation = (id: string, name: string) => POST<CommonDataRes>('/web/conversation/name', { conversation_id: id, name });

export const updateFeedback = (messageId: string, rating: string) => POST<CommonDataRes>('/web/message/feedbacks', { id: messageId, rating });

export const verifyAccessToken = (appId?: string) => POST<VerifyInfoRes>('/web/verify', { bot_id: appId });
