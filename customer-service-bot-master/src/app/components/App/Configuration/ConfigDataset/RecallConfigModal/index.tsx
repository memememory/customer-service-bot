'use client';
import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useContext } from 'use-context-selector';
import { Button, Message } from '@arco-design/web-react';
import ConfigContent from './ConfigContent';
import { useDebugConfigContext } from '@/context/DebugConfigContext';
import ModalBox from '@/app/components/Widget/Modal';
import OperationBtn from '@/app/components/App/Configuration/common/OperationBtn';
import { RETRIEVE_TYPE } from '@/types/app';
import { useModelListAndDefaultModelAndCurrentProviderAndModel } from '@/app/components/ModelProvider/hooks';
import { ModelTypeEnum } from '@/types/model';
import type { DatasetInfo } from '@/types/datasets';
import type { DatasetConfigs } from '@/types/debug';
import { DATASET_DEFAULT } from '@/config';
import { getMultipleRetrievalConfig, getSelectedDatasetsMode } from '@/app/components/Workflow/Nodes/KnowledgeRetrieval/utils';

type ParamsConfigProps = {
    disabled?: boolean;
    selectedDatasets: DatasetInfo[];
};
const ParamsConfig = ({ disabled, selectedDatasets }: ParamsConfigProps) => {
    const { t } = useTranslation();
    const { datasetConfigs, setDatasetConfigs, rerankSettingModalOpen, setRerankSettingModalOpen } = useDebugConfigContext();
    const [tempDataSetConfigs, setTempDataSetConfigs] = useState({
        ...datasetConfigs,
        top_k: datasetConfigs.top_k || DATASET_DEFAULT.top_k,
        score_threshold: datasetConfigs.score_threshold || DATASET_DEFAULT.score_threshold,
    });

    const handleSave = () => {
        // if (!isValid()) return;

        const config = { ...tempDataSetConfigs };
        if (config.retrieval_model === RETRIEVE_TYPE.multiWay && !config.reranking_model) {
            config.reranking_model = {
                //   reranking_provider_name: rerankDefaultModel?.provider?.provider,
                //   reranking_model_name: rerankDefaultModel?.model,
            } as any;
        }
        setDatasetConfigs(config);
        setRerankSettingModalOpen(false);
    };

    const handleSetTempDatasetConfigs = (newDatasetConfigs: DatasetConfigs) => {
        const { datasets, retrieval_model, score_threshold_enabled, ...restConfigs } = newDatasetConfigs;

        const retrievalConfig = getMultipleRetrievalConfig(
            {
                top_k: restConfigs.top_k,
                score_threshold: restConfigs.score_threshold,
                reranking_model: restConfigs.reranking_model && {
                    provider: restConfigs.reranking_model.reranking_provider_name,
                    model: restConfigs.reranking_model.reranking_model_name,
                },
                reranking_mode: restConfigs.reranking_mode,
                weights: restConfigs.weights,
                reranking_enable: restConfigs.reranking_enable,
            },
            selectedDatasets
        );

        setTempDataSetConfigs({
            ...retrievalConfig,
            reranking_model: restConfigs.reranking_model && {
                reranking_provider_name: restConfigs.reranking_model.reranking_provider_name,
                reranking_model_name: restConfigs.reranking_model.reranking_model_name,
            },
            retrieval_model,
            score_threshold_enabled,
            datasets,
        });
    };

    return (
        <>
            <OperationBtn
                type="sliderSetting"
                actionName={t('dataset.retrievalSettings')}
                disabled={disabled}
                onClick={() => {
                    if (disabled) return;
                    setRerankSettingModalOpen(true);
                }}
            />
            {rerankSettingModalOpen && (
                <ModalBox
                    alignCenter={false}
                    closable={false}
                    title={t('dataset.retrievalSettings')}
                    description={t('dataset.defaultRetrievalTip')}
                    visible={rerankSettingModalOpen}
                    onCancel={() => {
                        setRerankSettingModalOpen(false);
                    }}
                    className="sm:min-w-[528px]"
                    footer={null}
                >
                    <ConfigContent datasetConfigs={tempDataSetConfigs} onChange={handleSetTempDatasetConfigs} selectedDatasets={selectedDatasets} />
                    <div className="mt-5 flex justify-end gap-x-2">
                        <Button className="flex-shrink-0" onClick={() => setRerankSettingModalOpen(false)}>
                            {t('common.operation.cancel')}
                        </Button>
                        <Button type="primary" className="flex-shrink-0" onClick={handleSave}>
                            {t('common.operation.save')}
                        </Button>
                    </div>
                </ModalBox>
            )}
        </>
    );
};
export default memo(ParamsConfig);
