import { CustomerInfoResponse, VoiceListenRequest } from './../types/debug';
import { POST, GET, DELETE } from '@/common/request';
import type { CommonDataRes, CommonListResponse } from '@/types/common';
import type { SuggestedQuestionsRes } from '@/types/share';
import { AxiosHeaders } from 'axios';

export const fetchSuggestedQuestions = async (
    { conversationId, workflowId, num = 3, accessToken }: { workflowId?: string; conversationId: string; num?: number; accessToken?: string },
    getAbortController?: (controller: AbortController) => void
) => {
    const headers = new AxiosHeaders();
    headers.set('Authorization', `${accessToken}`);
    return GET<SuggestedQuestionsRes>(
        '/web/suggestion/next_questions',
        {
            workflow_id: workflowId,
            conversation_id: conversationId,
            num,
        },
        { headers, getAbortController }
    );
};

// 获取客户信息，用于验证场景
export const fetchCommonCustomerInfo = () => GET<CustomerInfoResponse>('/common/customer_info');

// 修改会话名称
export const updateConversationName = (params) => POST<CommonDataRes>('/conversation/name', params);

// 删除会话
export const deleteConversation = (id: string) => DELETE<CommonDataRes>('/conversation', { conversation_id: id });

// 试听功能
export const downloadVoiceListen = (params: VoiceListenRequest) => POST('/voice/listen', params, { responseType: 'blob' });
export const downloadVoiceBglisten = (params) => POST('/voice/bg_listen', params, { responseType: 'blob' });
