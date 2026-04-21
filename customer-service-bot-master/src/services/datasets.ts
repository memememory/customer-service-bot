import { AxiosHeaders } from 'axios';
import { POST, GET, DELETE, PATCH } from '@/common/request';
import type { CommonDataRes, CommonListResponse } from '@/types/common';
import type { FileInfoResponse } from '@/types/file';
import type { RetrievalConfig } from '@/types/app';
import type {
    DatasetInfo,
    DatasetQuery,
    DatasetInfoResponse,
    ProcessRuleResponse,
    DocumentSectionInfo,
    DocSectionInfoResponse,
    DocumentElementInfo,
    RecallTestRecord,
    RecallTestResult,
    QaSegmentInfo,
    ImageInfo,
    UploadImageInfo,
} from '@/types/datasets';

export const createDataset = (params) => POST<DatasetInfoResponse>('/kb', params);

export const deleteDataset = ({ id, group_id }: DatasetQuery) => DELETE<CommonDataRes>(`/kb`, { id, group_id });
export const checkUseDataset = (params) => GET<CommonDataRes>(`/bot/with_kb_id_list`, params);
export const updateDataset = (params) => PATCH<CommonDataRes>(`/kb`, params);

export const queryDataset = ({ id, group_id }: DatasetQuery) => GET<DatasetInfoResponse>(`/kb`, { id, group_id });

// export const fetchDatasetList = (params) => GET<CommonListResponse<DatasetInfo>>('/kb/list', params);
export const fetchDatasetList = (params) => {
    return GET<CommonListResponse<DatasetInfo>>(`/kb/list`, params);
};

export const fetchDocumentList = (params) => GET<CommonListResponse<FileInfoResponse>>('/kb/file', params);

export const fetchProcessRules = (datasetId?: string) => GET<ProcessRuleResponse>(`/kb/process_rules`, { kb_id: datasetId });
export const fetchDefaultRetrievalConfig = () => GET<RetrievalConfig>(`/kb/default_retrieval_model`);

// export const fetchDocumentSectionList = (params) => GET<CommonListResponse<DocumentSectionInfo>>('/doc_block/list', params);
// export const createDocumentSection = (params) => POST<DocSectionInfoResponse>('/doc_block', params);
// export const deleteDocumentSection = (id: string) => DELETE<CommonDataRes>('/doc_block', { id });
// export const updateDocumentSection = (params) => PATCH<DocSectionInfoResponse>('/doc_block', params);
// export const queryDocumentSection = (params) => GET<DocumentSectionInfo>('/doc_block', params);
// export const changeDocBlockStatus = (id: string, status: number) => POST<CommonDataRes>('/doc_block/change_status', { id, status });

export const fetchDocElementList = (params) => GET<CommonListResponse<DocumentElementInfo>>('/doc_element/list', params);
export const createDocumentSegment = (params) => POST<DocSectionInfoResponse>('/doc_element/create', params);
export const updateDocumentSegment = (params) => PATCH<DocSectionInfoResponse>('/doc_block', params);
export const changeSegmentStatus = ({ id, status, type }: { id: string; status: number; type: string }) =>
    POST<CommonDataRes>('/doc_element/change_status', { id, status, element_type: type });
export const deleteSegment = ({ id, type }: { id: string; type: string }) => DELETE<CommonDataRes>('/doc_element/delete', { id, element_type: type });

export const createQaSegment = ({ datasetId, fileId, question, answer }) =>
    POST<{ doc_qa: QaSegmentInfo }>('/doc_qas/create', { kb_id: datasetId, file_id: fileId, question, answer });
export const updateQaSegment = ({ id, question, answer }) => POST<{ doc_qa: QaSegmentInfo }>('/doc_qas/update', { id, question, answer });

export const recallTesting = ({ datasetId, topK, ...params }) =>
    POST<CommonListResponse<RecallTestResult>>(`/kb/search`, { kb_id: datasetId, top_k: topK, ...params });
export const fetchRecallRecords = ({ datasetId, current, pageSize }) =>
    GET<CommonListResponse<RecallTestRecord>>(`/kb/log/list`, { kb_id: datasetId, page: current, page_size: pageSize });

export const fetchDocImgQasList = (params) => GET<CommonListResponse<QaSegmentInfo>>('/doc_img_qas/list', params);
export const fetchDocImgQasInfo = (params) => GET<{ doc_img_qa: QaSegmentInfo }>('/doc_img_qas/info', params);
export const createDocImgQas = ({ datasetId, question, answer }) =>
    POST<{ doc_img_qa: QaSegmentInfo }>('/doc_img_qas/create', { kb_id: datasetId, question, answer });
export const updateDocImgQas = ({ id, question, answer }) => POST<{ doc_img_qa: QaSegmentInfo }>('/doc_img_qas/update', { id, question, answer });
export const saveDocImgQas = ({ id, question, answer }) => POST<{ doc_img_qa: QaSegmentInfo }>('/doc_img_qas/save', { id, question, answer });
export const changeDocImgQasStatus = ({ id, status, type }: { id: string; status: number; type: string }) =>
    POST<CommonDataRes>('/doc_img_qas/change_status', { id, status, element_type: type });
export const deleteDocImgQas = ({ id, type }: { id: string; type: string }) =>
    DELETE<CommonDataRes>('/doc_img_qas/delete', { id, element_type: type });

export const fetchImageList = (params) => GET<CommonListResponse<ImageInfo>>('/doc_img_qas/image_list', params);
export const deleteImage = ({ image_id }: { image_id: string }) => DELETE<CommonDataRes>('/doc_img_qas/image_delete', { image_id });
export const uploadImage = (data: FormData) =>
    POST<UploadImageInfo>('/doc_img_qas/image_upload', data, {
        headers: new AxiosHeaders({
            'Content-Type': 'multipart/form-data',
        }),
        timeout: 1000 * 60 * 10,
    });
// 获取mcp下面的工具列表
export const mcpToolList = (params) => GET<CommonListResponse<ImageInfo>>('/bot/mcp_tool_list', params);
