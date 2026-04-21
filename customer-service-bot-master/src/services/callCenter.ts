import { AxiosHeaders } from 'axios';
import { POST, GET, DELETE, PATCH } from '@/common/request';
import type { CommonListResponse } from '@/types/common';
import type {
    CallTaskInfo,
    CreateCallTaskParams,
    UpdateCallTaskParams,
    CallTaskListParams,
    CallTaskSearchParams,
    FilterCallRecordParams,
    CallRecordListResponse,
    UploadTaskListResponse,
    RecallParams,
    RecallResponse,
    BatchRecallParams,
    BatchRecallResponse,
    DeleteRecordParams,
    AddRemarkParams,
    StrategyListResponse,
    ExternalTaskList,
    ModelService,
    LineQuotaInfo,
} from '@/types/callCenter';

// ===== 呼叫任务模块 =====

export const createCallTask = (params: CreateCallTaskParams) => POST<CallTaskInfo>('/call_task', params);

export const getCallTaskDetail = (params: { id: string }) => GET<CallTaskInfo>('/call_task', params);

export const updateCallTask = (params: UpdateCallTaskParams) => PATCH<CallTaskInfo>('/call_task', params);

export const deleteCallTask = (params: { id: string }) => DELETE('/call_task', params);

export const getCallTaskList = (params: CallTaskListParams) => GET<CommonListResponse<CallTaskInfo>>('/call_task/list', params);

export const searchCallTask = (params: CallTaskSearchParams) => GET<CommonListResponse<CallTaskInfo>>('/call_task/search', params);

export const startCallTask = (params: { id: string }) => POST<CallTaskInfo>('/call_task/start', params);

export const pauseCallTask = (params: { id: string }) => POST<CallTaskInfo>('/call_task/pause', params);

export const resumeCallTask = (params: { id: string }) => POST<CallTaskInfo>('/call_task/resume', params);

export const terminateCallTask = (params: { id: string }) => POST<CallTaskInfo>('/call_task/terminate', params);

export const uploadTaskList = (data: FormData) =>
    POST<UploadTaskListResponse>('/call_task/upload_task_list', data, {
        headers: new AxiosHeaders({ 'Content-Type': 'multipart/form-data' }),
        timeout: 1000 * 60 * 10,
    });

export const downloadTemplate = (params: { bot_id: string }) =>
    GET('/call_task/download_template', params, { responseType: 'blob' });

export const checkBotOccupied = (params: { bot_id: string }) =>
    GET<{ is_occupied: boolean }>('/call_task/bot', params);

export const getExternalTaskList = (params: { team_id: string; group_id: string }) =>
    GET<CommonListResponse<ExternalTaskList>>('/call_task/external_task_list', params);

export const getQualityModelServices = () =>
    GET<{ list: ModelService[] }>('/call_task/quality_model_services');

export const getSummaryModelServices = () =>
    GET<{ list: ModelService[] }>('/call_task/summary_model_services');

// ===== 通话记录模块 =====

export const filterCallRecords = (params: FilterCallRecordParams) =>
    POST<CallRecordListResponse>('/call_record/filter', params);

export const recallRecord = (params: RecallParams) =>
    POST<RecallResponse>('/call_record/recall', params);

export const batchRecall = (params: BatchRecallParams) =>
    POST<BatchRecallResponse>('/call_record/batch_recall', params);

export const deleteCallRecord = (params: DeleteRecordParams) =>
    POST<{ success: boolean; message: string }>('/call_record/delete', params);

export const addRemark = (params: AddRemarkParams) =>
    POST<{ success: boolean; message: string }>('/call_record/remark', params);

export const getStrategyList = (params: { group_name: string; team_name: string }) =>
    GET<StrategyListResponse>('/call_record/strategy_list', params);

// ===== 语音线路模块 =====

export const getGroupLineQuota = (params: { group_id: string; team_id: string }) =>
    GET<{ line_infos: LineQuotaInfo[] }>('/voice/line/group/quota', params);
