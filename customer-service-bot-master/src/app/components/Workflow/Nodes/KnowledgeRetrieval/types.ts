import type { CommonNodeType } from '@/app/components/Workflow/types';
import type { ModelConfig } from '@/types/debug';
import type { RETRIEVE_TYPE } from '@/types/app';
import type { RerankingModeEnum } from '@/types/datasets';

export type MultipleRetrievalConfig = {
    top_k: number;
    score_threshold: number | null | undefined;
    reranking_model?: {
        provider: string;
        model: string;
    };
    reranking_mode?: RerankingModeEnum;
    weights?: {
        vector_setting: {
            vector_weight: number;
            embedding_provider_name: string;
            embedding_model_name: string;
        };
        keyword_setting: {
            keyword_weight: number;
        };
    };
    reranking_enable?: boolean;
};

export type SingleRetrievalConfig = {
    model: ModelConfig;
};
