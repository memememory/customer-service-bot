'use client';

import { memo, useCallback, useEffect, useMemo } from 'react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Message, Switch } from '@arco-design/web-react';
// import WeightedScore from './weighted-score';
import TopKItem from '@/app/components/Widget/ParamItem/TopKItem';
import ScoreThresholdItem from '@/app/components/Widget/ParamItem/ScoreThresholdItem';
import { RETRIEVE_TYPE } from '@/types/app';
import type { DatasetConfigs, ModelConfig } from '@/types/debug';
import type { DatasetInfo } from '@/types/datasets';
import ModelSelector from '@/app/components/ModelProvider/ModelSelector';
import { useCurrentProviderAndModel, useModelListAndDefaultModelAndCurrentProviderAndModel } from '@/app/components/ModelProvider/hooks';
import ModelParameterPanel from '@/app/components/ModelProvider/ModelParameterPanel';
import Tooltip from '@/app/components/Widget/Tooltip';
import { RerankingModeEnum } from '@/types/datasets';
import { ModelTypeEnum } from '@/types/model';
import classNames from '@/utils/classnames';
import { DATASET_DEFAULT } from '@/config';
import { useSelectedDatasetsMode } from '@/app/components/Workflow/Nodes/KnowledgeRetrieval/hooks';

type Props = {
    datasetConfigs: DatasetConfigs;
    onChange: (configs: DatasetConfigs, isRetrievalModeChange?: boolean) => void;
    isInWorkflow?: boolean;
    singleRetrievalModelConfig?: ModelConfig;
    onSingleRetrievalModelChange?: (config: ModelConfig) => void;
    onSingleRetrievalModelParamsChange?: (config: ModelConfig) => void;
    selectedDatasets?: DatasetInfo[];
};

const ConfigContent: FC<Props> = ({
    datasetConfigs,
    onChange,
    isInWorkflow,
    singleRetrievalModelConfig: singleRetrievalConfig = {} as ModelConfig,
    onSingleRetrievalModelChange = () => {},
    onSingleRetrievalModelParamsChange = () => {},
    selectedDatasets = [],
}) => {
    const { t } = useTranslation();
    const selectedDatasetsMode = useSelectedDatasetsMode(selectedDatasets);
    const retrievalType = datasetConfigs.retrieval_model;

    useEffect(() => {
        if (retrievalType === RETRIEVE_TYPE.oneWay) {
            onChange(
                {
                    ...datasetConfigs,
                    retrieval_model: RETRIEVE_TYPE.multiWay,
                },
                isInWorkflow
            );
        }
    }, [retrievalType]);

    // const { modelList: rerankModelList, defaultModel: rerankDefaultModel } = useModelListAndDefaultModelAndCurrentProviderAndModel(
    //     ModelTypeEnum.rerank
    // );

    // const rerankModel = (() => {
    //     if (datasetConfigs.reranking_model?.reranking_provider_name) {
    //         return {
    //             provider_name: datasetConfigs.reranking_model.reranking_provider_name,
    //             model_name: datasetConfigs.reranking_model.reranking_model_name,
    //         };
    //     } else if (rerankDefaultModel) {
    //         return {
    //             provider_name: rerankDefaultModel.provider_name,
    //             model_name: rerankDefaultModel.model,
    //         };
    //     }
    // })();

    const handleParamChange = (key: string, value: number) => {
        if (key === 'top_k') {
            onChange({
                ...datasetConfigs,
                top_k: value,
            });
        } else if (key === 'score_threshold') {
            onChange({
                ...datasetConfigs,
                score_threshold: value,
            });
        }
    };

    const handleSwitch = (key: string, enable: boolean) => {
        if (key === 'top_k') return;
        onChange({
            ...datasetConfigs,
            score_threshold_enabled: enable,
        });
    };

    const model = singleRetrievalConfig;

    const rerankingModeOptions = [
        {
            value: RerankingModeEnum.WeightedScore,
            label: t('dataset.weightedScore.title'),
            tips: t('dataset.weightedScore.description'),
        },
        {
            value: RerankingModeEnum.RerankingModel,
            label: t('common.modelProvider.rerankModel.key'),
            tips: t('common.modelProvider.rerankModel.tip'),
        },
    ];

    const showWeightedScore = selectedDatasetsMode.allHighQuality && !selectedDatasetsMode.inconsistentEmbeddingModel;

    const showWeightedScorePanel = showWeightedScore && datasetConfigs.reranking_mode === RerankingModeEnum.WeightedScore && datasetConfigs.weights;
    const selectedRerankMode = datasetConfigs.reranking_mode || RerankingModeEnum.RerankingModel;

    const showRerankModel = useMemo(() => {
        if (datasetConfigs.reranking_enable === false && selectedDatasetsMode.allEconomic) return false;

        return true;
    }, [datasetConfigs.reranking_enable, selectedDatasetsMode.allEconomic]);

    return (
        <div className="space-y-3 mt-4">
            {selectedDatasetsMode.inconsistentEmbeddingModel && (
                <div className="system-xs-medium text-text-warning">{t('dataset.inconsistentEmbeddingModelTip')}</div>
            )}
            {selectedDatasetsMode.mixtureInternalAndExternal && (
                <div className="system-xs-medium text-text-warning">{t('dataset.mixtureInternalAndExternalTip')}</div>
            )}
            {selectedDatasetsMode.allExternal && <div className="system-xs-medium text-text-warning">{t('dataset.allExternalTip')}</div>}
            {selectedDatasetsMode.mixtureHighQualityAndEconomic && (
                <div className="system-xs-medium text-text-warning">{t('dataset.mixtureHighQualityAndEconomicTip')}</div>
            )}

            <div className="space-y-4">
                {/* {showWeightedScorePanel && (
                    <WeightedScore
                        value={{
                            value: [datasetConfigs.weights!.vector_setting.vector_weight, datasetConfigs.weights!.keyword_setting.keyword_weight],
                        }}
                        onChange={handleWeightedScoreChange}
                    />
                )} */}
                <TopKItem value={datasetConfigs.top_k} onChange={handleParamChange} enable={true} />
                <ScoreThresholdItem
                    value={datasetConfigs.score_threshold}
                    onChange={handleParamChange}
                    enable={datasetConfigs.score_threshold_enabled}
                    hasSwitch={true}
                    onSwitchChange={handleSwitch}
                />
            </div>
        </div>
    );
};
export default memo(ConfigContent);
