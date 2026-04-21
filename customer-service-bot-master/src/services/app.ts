import { AxiosHeaders } from 'axios';
import { POST, GET, DELETE, PATCH } from '@/common/request';
import type { CommonDataRes, CommonListResponse } from '@/types/common';
import type { AppInfoResponse, AppKeyResponse } from '@/types/app';
import type { ModelConfigResponse } from '@/types/debug';

export const createApp = (params) => POST<AppInfoResponse>('/bot', params);
export const copyApp = (params) => POST<AppInfoResponse>('/bot/copy', params);
export const deleteApp = (params) => DELETE<CommonDataRes>('/bot', params);
export const updateApp = (params) => PATCH<AppInfoResponse>('/bot', params);
export const fetchAppInfo = ({ appId, groupId }: { appId: string; groupId?: string }) =>
    GET<AppInfoResponse>('/bot', { id: appId, gourp_id: groupId });
//agent列表
export const fetchAppList = (params) => GET<CommonListResponse<AppInfoResponse>>('/bot/list', params);
//agent搜索列表
export const searchAppList = (params) => GET<CommonListResponse<AppInfoResponse>>('/bot/search', params);

//获取模型信息
export const fetchAppModelConfig = ({ id }: { id: string }) => GET<ModelConfigResponse>('/bot/model_config', { id });
export const updateAppModelConfig = (params: ModelConfigResponse) => PATCH<ModelConfigResponse>('/bot/model_config', params);

export const createAppKey = (botId: string) => POST<AppKeyResponse>('/bot/key', { bot_id: botId });
export const deleteAppKey = (apiKey: string) => DELETE<CommonDataRes>('/bot/key', { api_key: apiKey });
export const fetchAppKeyList = ({ appId, page, pageSize }: { appId: string; page: number; pageSize: number }) =>
    GET<AppKeyResponse[]>('/bot/key', {
        bot_id: appId,
        page,
        page_size: pageSize,
        offset: 0,
        limit: 10,
    });

//标注页面
export const fetchMarkList = (params) => GET<CommonListResponse<AppInfoResponse>>('/bot/qas/list', params);
export const createMark = (params) => POST<CommonListResponse<AppInfoResponse>>('/bot/qas', params);
export const updateMark = (params) => PATCH<AppInfoResponse>('/bot/qas', params);
export const deleteMark = (params) => DELETE<AppInfoResponse>('/bot/qas', params);
export const exportMark = (params) => GET('/bot/qas/export', params, { responseType: 'blob' });
export const uploadMark = (data: FormData) =>
    POST<any>('/bot/qas/import', data, {
        headers: new AxiosHeaders({
            'Content-Type': 'multipart/form-data',
        }),
        timeout: 1000 * 60 * 10,
    });
// 获取相似问
export const simQsList = (params) => GET<CommonListResponse<AppInfoResponse>>('/sim_qs', params);

//同义词页面
export const fetchSynonymsList = (params) => GET<CommonListResponse<AppInfoResponse>>('/bot/synonyms/list', params);
export const createSynonyms = (params) => POST<CommonListResponse<AppInfoResponse>>('/bot/synonyms', params);
export const updateSynonyms = (params) => PATCH<AppInfoResponse>('/bot/synonyms', params);
export const deleteSynonyms = (params) => DELETE<AppInfoResponse>('/bot/synonyms', params);
export const exportSynonyms = (params) => GET('/bot/synonyms/export', params, { responseType: 'blob' });

//日志页面
export const logsList = (params) => GET<CommonListResponse<AppInfoResponse>>('/conversations', params);
export const logsDetails = (params) => GET<CommonListResponse>('/mix_messages', params);
export const logsExport = (params) => GET('/conversations/download', params, { responseType: 'blob' });
export const logsFeedback = (params) => POST('/message/operator_feedbacks', params);

//获取模板
export const getBotTemplate = (params) => GET<CommonListResponse<AppInfoResponse>>('/bot/template', params);
export const createBotTemplate = (params) => POST<CommonListResponse<AppInfoResponse>>('/bot/template', params); // 根据模板创建

//AI创建
export const creatIcon = (params) => POST<CommonListResponse<AppInfoResponse>>('/bot/icon', params); // 根据模板创建
export const optimizePrompt = (params) => POST<CommonListResponse<AppInfoResponse>>('/llm_generate/optimize_prompt', params); // AI创建提示词
export const upLoadIcon = (data: FormData) =>
    POST<any>('/bot/icon', data, {
        headers: new AxiosHeaders({
            'Content-Type': 'multipart/form-data',
        }),
        timeout: 1000 * 60 * 10,
    });

export const optimizeOpen = (params) => POST<CommonListResponse<AppInfoResponse>>('llm_generate/optimize', params); // AI创建提示词
