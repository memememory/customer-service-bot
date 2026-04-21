import { uniq } from 'lodash-es';
import { DATASET_DEFAULT } from '@/config';
import { DatasetInfo, SelectedDatasetsMode, IndexTechniqueType, DatasetProvider, RerankingModeEnum, DEFAULT_WEIGHTED_SCORE } from '@/types/datasets';
import { RETRIEVE_METHOD } from '@/types/app';
import type { MultipleRetrievalConfig } from './types';

export const getSelectedDatasetsMode = (datasets: DatasetInfo[]) => {
    let allHighQuality = true;
    let allHighQualityVectorSearch = true;
    let allHighQualityFullTextSearch = true;
    let allEconomic = true;
    let mixtureHighQualityAndEconomic = true;
    let allExternal = true;
    let allInternal = true;
    let mixtureInternalAndExternal = true;
    let inconsistentEmbeddingModel = false;
    if (!datasets.length) {
        allHighQuality = false;
        allHighQualityVectorSearch = false;
        allHighQualityFullTextSearch = false;
        allEconomic = false;
        mixtureHighQualityAndEconomic = false;
        inconsistentEmbeddingModel = false;
        allExternal = false;
        allInternal = false;
        mixtureInternalAndExternal = false;
    }
    datasets.forEach((dataset) => {
        if (dataset.indexing_technique === IndexTechniqueType.ECONOMY) {
            allHighQuality = false;
            allHighQualityVectorSearch = false;
            allHighQualityFullTextSearch = false;
        }
        if (dataset.indexing_technique === IndexTechniqueType.HIGH_QUALITY) {
            allEconomic = false;

            if (dataset.retrieval_model.search_method !== RETRIEVE_METHOD.SEMANTIC) {
                allHighQualityVectorSearch = false;
            }

            if (dataset.retrieval_model.search_method !== RETRIEVE_METHOD.FULL_TEXT) {
                allHighQualityFullTextSearch = false;
            }
        }
        if (dataset.provider !== DatasetProvider.EXTERNAL) {
            allExternal = false;
        } else {
            allInternal = false;
            allHighQuality = false;
            allHighQualityVectorSearch = false;
            allHighQualityFullTextSearch = false;
            mixtureHighQualityAndEconomic = false;
        }
    });

    if (allExternal || allInternal) {
        mixtureInternalAndExternal = false;
    }

    if (allHighQuality || allEconomic) {
        mixtureHighQualityAndEconomic = false;
    }

    if (allHighQuality) {
        inconsistentEmbeddingModel = uniq(datasets.map((item) => item.embedding_model)).length > 1;
    }

    return {
        allHighQuality,
        allHighQualityVectorSearch,
        allHighQualityFullTextSearch,
        allEconomic,
        mixtureHighQualityAndEconomic,
        allInternal,
        allExternal,
        mixtureInternalAndExternal,
        inconsistentEmbeddingModel,
    } as SelectedDatasetsMode;
};

export const getMultipleRetrievalConfig = (multipleRetrievalConfig: MultipleRetrievalConfig, selectedDatasets: DatasetInfo[]) => {
    const {
        allHighQuality,
        allHighQualityVectorSearch,
        allHighQualityFullTextSearch,
        allEconomic,
        mixtureHighQualityAndEconomic,
        allInternal,
        allExternal,
        mixtureInternalAndExternal,
        inconsistentEmbeddingModel,
    } = getSelectedDatasetsMode(selectedDatasets);

    const {
        top_k = DATASET_DEFAULT.top_k,
        score_threshold,
        reranking_mode,
        reranking_model,
        weights,
        reranking_enable,
    } = multipleRetrievalConfig || { top_k: DATASET_DEFAULT.top_k };

    const result = {
        top_k,
        score_threshold,
        reranking_mode,
        reranking_model,
        weights,
        reranking_enable: allEconomic ? reranking_enable : true,
    };

    if (allEconomic || mixtureHighQualityAndEconomic || inconsistentEmbeddingModel || allExternal || mixtureInternalAndExternal) {
        result.reranking_mode = RerankingModeEnum.RerankingModel;
    }

    if (allHighQuality && !inconsistentEmbeddingModel && reranking_mode === undefined && allInternal) {
        result.reranking_mode = RerankingModeEnum.WeightedScore;
    }

    if (
        allHighQuality &&
        !inconsistentEmbeddingModel &&
        (reranking_mode === RerankingModeEnum.WeightedScore || reranking_mode === undefined) &&
        allInternal &&
        !weights
    ) {
        result.weights = {
            vector_setting: {
                vector_weight: allHighQualityVectorSearch
                    ? DEFAULT_WEIGHTED_SCORE.allHighQualityVectorSearch.semantic
                    : allHighQualityFullTextSearch
                    ? DEFAULT_WEIGHTED_SCORE.allHighQualityFullTextSearch.semantic
                    : DEFAULT_WEIGHTED_SCORE.other.semantic,
                embedding_provider_name: selectedDatasets[0].embedding_model_provider,
                embedding_model_name: selectedDatasets[0].embedding_model,
            },
            keyword_setting: {
                keyword_weight: allHighQualityVectorSearch
                    ? DEFAULT_WEIGHTED_SCORE.allHighQualityVectorSearch.keyword
                    : allHighQualityFullTextSearch
                    ? DEFAULT_WEIGHTED_SCORE.allHighQualityFullTextSearch.keyword
                    : DEFAULT_WEIGHTED_SCORE.other.keyword,
            },
        };
    }

    return result;
};
