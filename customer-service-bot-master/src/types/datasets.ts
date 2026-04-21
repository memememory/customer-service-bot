import { RetrievalConfig } from './app';
import { Tag } from './common';

export enum DataSourceType {
    FILE = 'common',
    FAQ = 'faq',
    NOTION = 'notion',
    WEB = 'web',
    IMAGE_TEXT = 'imageText',
}

export enum SegmentationMode {
    AUTO = 'automatic',
    CUSTOM = 'custom',
}

export enum IndexTechniqueType {
    HIGH_QUALITY = 'high_quality', // 高质量
    ECONOMY = 'economy', // 经济
}

export enum DatasetProvider {
    INTERNAL = 'internal',
    EXTERNAL = 'external',
}

export enum DatasetPermission {
    ONLY_ME = 'only_me',
    ALL_TEAM_MEMBERS = 'all_team_members',
    PARTIAL_MEMBERS = 'partial_members',
}

export const DEFAULT_SEGMENT_CONFIG = {
    delimiter: '\\r\\n',
    maxTokens: 1000,
    chunkOverlap: 50,
};

export type SegmentationConfig = {
    delimiter: string;
    max_tokens: number;
    chunk_overlap: number;
};

export type PreProcessingRule = {
    id: string;
    enabled: boolean;
};

export type Rules = {
    pre_processing_rules: PreProcessingRule[];
    segmentation: SegmentationConfig;
};

export type ProcessRules = {
    mode: SegmentationMode;
    pre_processing_rules?: PreProcessingRule[];
    segmentation?: SegmentationConfig;
};

export type ProcessRuleResponse = {
    process_rules: ProcessRules;
};

export type DatasetQuery = {
    id: string;
    group_id?: string;
};

export type DatasetInfo = {
    id: string;
    name: string;
    icon: string;
    icon_background: string;
    description: string;
    permission: DatasetPermission;
    data_source_type: DataSourceType;
    indexing_technique: IndexTechniqueType;
    created_by: string;
    updated_by: string;
    updated_at: number;
    app_count: number;
    document_count: number;
    token_num: number;
    embedding_model: string;
    embedding_model_id?: string;
    embedding_model_provider: string;
    embedding_available: boolean;
    process_rules: ProcessRules;
    // retrieval_model_dict: RetrievalConfig;
    retrieval_model: RetrievalConfig;
    tags: Tag[];
    partial_members?: any[];
    provider?: string;
};
export type McpInfo = {
    id?: string;
    name: string;
    description: string;
    sse_url: string;
    header: string;
    mcp_tools: any[];
};

export type DatasetInfoResponse = DatasetInfo;

export interface DocMetadataPosition {
    page_id: number;
    page_width: number;
    page_height: number;
    bbox: number[];
}

export interface DocMetadataLinks {
    category: string;
    key: string;
    url: string;
}

export interface DocumentQAInfo {
    id: string;
    file_id: string;
    name: string;
    ext: string;
    question: string;
    answer: string;
    status: number;
    created_time: string;
    updated_time: string;
}
export interface DocumentBlockInfo {
    id: string;
    file_id: string;
    ext: string;
    kb_id: string;
    category: string;
    text: string;
    order_id: number;
    status: number;
    metadata: {
        position: DocMetadataPosition[];
        links: DocMetadataLinks[];
        level: number;
        caption: string;
        footnote: string;
    };
    created_time: string;
    updated_time: string;
}

export type DocumentElementInfo = DocumentBlockInfo & DocumentQAInfo;

export enum DocumentElementType {
    BLOCK = 'doc_block',
    QA = 'doc_qa',
    IMG_QA = 'doc_img_qa',
}

export interface DocumentSectionInfo extends DocumentElementInfo {
    element_type: DocumentElementType;
}

export interface DocSectionInfoResponse {
    doc_element: DocumentSectionInfo;
}

export type QaSegmentInfo = {
    id: string;
    file_id: string;
    name: string;
    ext: string;
    question: string;
    answer: string;
    status: number;
    created_time: string;
    updated_time: string;
};

export const DEFAULT_WEIGHTED_SCORE = {
    allHighQualityVectorSearch: {
        semantic: 1.0,
        keyword: 0,
    },
    allHighQualityFullTextSearch: {
        semantic: 0,
        keyword: 1.0,
    },
    semanticFirst: {
        semantic: 0.7,
        keyword: 0.3,
    },
    keywordFirst: {
        semantic: 0.3,
        keyword: 0.7,
    },
    other: {
        semantic: 0.7,
        keyword: 0.3,
    },
};

export type SelectedDatasetsMode = {
    allHighQuality: boolean;
    allHighQualityVectorSearch: boolean;
    allHighQualityFullTextSearch: boolean;
    allEconomic: boolean;
    mixtureHighQualityAndEconomic: boolean;
    allInternal: boolean;
    allExternal: boolean;
    mixtureInternalAndExternal: boolean;
    inconsistentEmbeddingModel: boolean;
};

export enum WeightedScoreEnum {
    SemanticFirst = 'semantic_first',
    KeywordFirst = 'keyword_first',
    Customized = 'customized',
}

export enum RerankingModeEnum {
    RerankingModel = 'reranking_model',
    WeightedScore = 'weighted_score',
}

export const DEFAULT_PROCESS_RULE = {
    mode: 'custom',
    pre_processing_rules: [
        {
            id: 'remove_extra_spaces',
            enabled: true,
        },
        {
            id: 'remove_urls_emails',
            enabled: false,
        },
    ],
    segmentation: {
        delimiter: DEFAULT_SEGMENT_CONFIG.delimiter,
        max_tokens: DEFAULT_SEGMENT_CONFIG.maxTokens,
        chunk_overlap: DEFAULT_SEGMENT_CONFIG.chunkOverlap,
    },
};

export type SegmentInfo = {
    segment_id?: string;
    content?: string;
    score: number;
    file_id: string;
    name: string;
    ext: string;
    page_ids?: number[];
    created_time: string;
    updated_time: string;
};

export type QAInfo = {
    qa_id?: string;
    score: number;
    file_id: string;
    name: string;
    ext: string;
    question?: string;
    answer?: string;
    created_time: string;
    updated_time: string;
};

export type RecallTestRecord = SegmentInfo &
    QAInfo & {
        id: string;
    };

export type RecallTestResult = {
    segments: SegmentInfo[];
    qas: QAInfo[];
};
export type DocumentGroupInfo = {
    id: string;
    name: string;
    desc: string;
    status: Number;
    creater_id: string;
    admin_ids: [];
    created_team_num: Number;
    created_time: string;
    updated_time: string;
};

export type ImageInfo = {
    doc_img_qa_id: string;
    image_id: string;
    image_url: string;
    created_time: string;
    updated_time: string;
};

export type UploadImageInfo = {
    image_id: string;
    image_url: string;
};
