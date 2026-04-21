import { SegmentationMode } from '@/types/datasets';

export enum FileUploadState {
    PENDING = 'pending',
    PROCESSING = 'processing',
    SUCCESS = 'success',
    FAILED = 'failed',
}

export type CustomFile = File & {
    file_id: string;
    file_name: string;
    file_ext: string;
    file_b64: string;
};

export type CustomFileInfo = {
    file_id: string;
    name: string;
    ext?: string;
    size?: number;
};

export type FileBaseInfo = {
    file_id: string;
    name: string;
    ext: string;
    size: number;
    file_status?: number;
    created_time?: string;
    updated_time?: string;
    status?: number;
    source?: string;
};

export type FileTechInfo = {
    segment_rule: SegmentationMode;
    paragraph_length: number;
    average_paragraph_length: number;
    paragraph_num: number;
    recall_num: number;
    recall_duration: number;
    recall_tokens: number;
};

export type FileInfo = CustomFileInfo & {
    file_id: string;
    file?: File;
    progress?: number;
    uploadState?: FileUploadState;
};

export type FileInfoResponse = FileBaseInfo & {
    parse_type: string;
    recall_num?: number;
    token_num?: number;
    file_status: number;
    parse_status: number;
    status: number;
    total_num: number;
    processed: number;
    source?: string;
    upload_time?: string;
};

export type DocumentInfo = FileBaseInfo;

export interface SupportedTypesResponse {
    extensions: string[];
}

export interface UploadFileResponse {
    file_id: string;
}

export type UploadFileConfig = {
    batch_size: number;
    file_size_limit: number;
    image_file_size_limit: number;
    supported_exts: string[];
    supported_parse_types: string[];
};

export interface UploadFileConfigResponse {
    info: UploadFileConfig;
}

export interface PreviewFileResponse {
    name: string;
    ext: string;
    text: string;
}

export interface PreviewTableResponse {
    list: object[];
}

export interface StartParseDocumentResponse {
    kb_id: string;
    kb_name: string;
    file_ids: string[];
}

export const DocumentIndexingStatusList = ['waiting', 'parsing', 'cleaning', 'splitting', 'indexing', 'paused', 'error', 'completed'] as const;

export type DocumentIndexingStatus = (typeof DocumentIndexingStatusList)[number];

export type ParseDocumentStatusInfo = {
    file_id: string;
    name: string;
    ext: string;
    size: number;
    stage: DocumentIndexingStatus;
    status: number;
    // processing_started_at: number
    // parsing_completed_at: number
    // cleaning_completed_at: number
    // splitting_completed_at: number
    // completed_at: any
    // paused_at: any
    // error: any
    // stopped_at: any
    processed: number;
    total_num: number;
};

export interface ParseDocumentStatusResponse {
    infos: ParseDocumentStatusInfo[];
}

export type FileSegmentEstimate = {
    file_id: string;
    segment_num: number;
};

export type FileMoreInfoResponse = {
    basic_info: FileBaseInfo;
    tech_info: FileTechInfo;
};

export enum ParseStatusEnum {
    Prepare = 0,
    Success = 1,
    Failed = 2,
    ForceNotProcess = 3,
    ParseDocument = 4,
    PrepareGenerateVector = 5,
    GenerateVector = 6,
    UnknownError = 7,
    PrepareGenerateQaVector = 8,
    GenerateQaVector = 9,
    PrepareGenerateSimQVector = 10,
    GenerateSimQVector = 11,
    // generateSemantic = 10,
    // prepareGenerateReranking = 11,
    // generateReranking = 12,
    // prepareGenerateFinal = 13,
    // generateFinal = 14,
    // finish = 15,
}

export enum FileStatusEnum {
    Enable = 0,
    Disabled = 1,
}

export enum TransferMethod {
    all = 'all',
    local_file = 'local_file',
    remote_url = 'remote_url',
}

export type VisionFile = {
    id?: string;
    type: string;
    transfer_method: TransferMethod;
    url: string;
    upload_file_id: string;
    belongs_to?: string;
};
