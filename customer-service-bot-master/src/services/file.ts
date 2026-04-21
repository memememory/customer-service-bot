import { AxiosProgressEvent, AxiosHeaders } from 'axios';
import { POST, GET, DELETE } from '@/common/request';
import { downloadBlob } from '@/utils';
import type { CommonDataRes, CommonListResponse } from '@/types/common';
import type {
    UploadFileConfigResponse,
    UploadFileResponse,
    PreviewFileResponse,
    PreviewTableResponse,
    FileSegmentEstimate,
    StartParseDocumentResponse,
    ParseDocumentStatusResponse,
    FileMoreInfoResponse,
} from '@/types/file';

type UploadFileParams = {
    file_name: string;
    file_ext: string;
    file_b64: string;
};

export const uploadFile = (data: FormData, onUploadProgress: (progressEvent: AxiosProgressEvent) => void) => {
    return POST<UploadFileResponse>('/file/form', data, {
        headers: new AxiosHeaders({
            'Content-Type': 'multipart/form-data',
        }),
        timeout: 1000 * 60 * 10, // 10分钟
        onUploadProgress,
    });
};

export const uploadFileByBase64 = (data: FormData, onUploadProgress: (progressEvent: AxiosProgressEvent) => void) => {
    return POST<UploadFileResponse>('/file/upload', data, {
        headers: new AxiosHeaders({
            'Content-Type': 'multipart/form-data',
        }),
        timeout: 1000 * 60 * 10, // 10分钟
        onUploadProgress,
    });
};

export const downloadTemplate = (templateType?: string) => GET('/file/template', { templateType });

// export const fetchSupportedTypes = () => GET<SupportedTypesResponse>('/file/supported_types');
export const fetchUploadFileConfig = () => GET<UploadFileConfigResponse>('/file/upload');
export const previewFile = (file_id: string) => GET<PreviewFileResponse>('/file/preview', { file_id });
export const previewTable = (file_id: string) => GET<PreviewTableResponse>('/file/preview_table', { file_id });

export const startParseDocument = ({ datasetId, datasetName, fileIds }) =>
    POST<StartParseDocumentResponse>('/file/parse', { kb_id: datasetId, kb_name: datasetName, file_ids: fileIds });
export const fetchParseDocumentsInfo = ({ fileIds }) => GET<ParseDocumentStatusResponse>('/file/parse', { file_ids: fileIds });

export const fetchFileSegmentEstimate = ({ fileIds }) => GET<CommonListResponse<FileSegmentEstimate>>(`/file/segment_num`, { file_ids: fileIds });

export const queryFileMoreInfo = (file_id: string) => GET<FileMoreInfoResponse>('/file/more_info', { file_id });
export const updateFileStatus = (file_id: string, status: number) => POST<CommonDataRes>('/file/change_status', { file_id, status });
export const deleteFile = (file_id: string) => DELETE<CommonDataRes>('/file/delete', { file_id });
export const renameFile = (file_id: string, newName: string) => POST<CommonDataRes>('/file/rename', { file_id, new_name: newName });

export const downloadFAQTemplate = () => GET('/faq_template/download', {}, { responseType: 'blob' });
export const downloadIcon = (url) => GET(url, {}, { responseType: 'blob' });


export const downloadAudio = (call_id: string) => POST('/audio/download', { call_id },{ responseType: 'blob' });