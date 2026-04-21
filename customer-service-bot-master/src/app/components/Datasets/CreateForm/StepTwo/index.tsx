import { FC, useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useMount } from 'ahooks';
import { useRouter } from 'next/navigation';
import classNames from '@/utils/classnames';
import { Button, Message, Modal, Tag } from '@arco-design/web-react';

import RadioCard from '@/app/components/Widget/RadioCard';
import SegmentMethodConfig from '@/app/components/Datasets/SegmentMethodConfig';
import ModelSelector from '@/app/components/ModelProvider/ModelSelector';
import RetrievalMethodConfig from '@/app/components/Datasets/RetrievalMethodConfig';
import PreprocessDocument from '@/app/components/Datasets/CreateForm/StepTwo/PreprocessDocument';
import FragementCard from '@/app/components/Datasets/FragementCard';

import { useDatasetDetailContext } from '@/context/DatasetDetailContext';

import useRequest from '@/hooks/useRequest';
import { fetchProcessRules, createDataset, updateDataset, fetchDefaultRetrievalConfig } from '@/services/datasets';
import { startParseDocument, previewFile } from '@/services/file';
import {
    useModelListAndDefaultModel,
    useModelListAndDefaultModelAndCurrentProviderAndModel,
} from '@/app/components/ModelProvider/hooks';

import escape from '@/utils/escape';
import unescape from '@/utils/unescape';
import { PreviewFileResponse, FileInfo, DocumentInfo } from '@/types/file';
import { RETRIEVE_METHOD, RetrievalConfig } from '@/types/app';
import { ModelStatusEnum, ModelTypeEnum, DefaultModel, DEFAULT_EMBEDDING_MODEL } from '@/types/model';
import {
    SegmentationMode,
    SegmentationConfig,
    DEFAULT_SEGMENT_CONFIG,
    DataSourceType,
    IndexTechniqueType,
    ProcessRules,
    PreProcessingRule,
    Rules,
    DEFAULT_PROCESS_RULE,
} from '@/types/datasets';

import IconFolder from '@/assets/icons/folder.svg';

import style from '../../style.module.css';

type StepTwoProps = {
    className?: string;
    datasetId?: string;
    isSetting?: boolean;
    dataSourceType: DataSourceType;
    fileList: FileInfo[];
    indexTechniqueType: IndexTechniqueType;
    isAPIKeySet?: boolean;
    // documentDetail?: string;
    filePreviewInfo?: PreviewFileResponse;
    updateIndexTypeCache?: (indexType: IndexTechniqueType) => void;
    updateCreateResultCache?: (result: any) => void;
    onChangeStep?: (step: number) => void;
    onSave?: () => void;
    onCancel?: () => void;
    datasetName?: string;
};

const StepTwo: FC<StepTwoProps> = ({
    className,
    datasetId,
    isSetting,
    onChangeStep,
    dataSourceType,
    fileList,
    indexTechniqueType,
    isAPIKeySet,
    filePreviewInfo,
    updateIndexTypeCache,
    updateCreateResultCache,
    onSave,
    onCancel,
    datasetName,
}) => {
    const { t } = useTranslation();
    const router = useRouter();
    const { dataset: currentDataset, mutateDatasetRes } = useDatasetDetailContext();
    const [isSubmiting, setIsSubmiting] = useState(false);
    const [fragmentPreviewVisible, setFragmentPreviewVisible] = useState(false);

    const [segmentationType, setSegmentationType] = useState<SegmentationMode>(SegmentationMode.AUTO);
    const hasSetIndexType = !!indexTechniqueType;
    const [indexType, setIndexType] = useState<IndexTechniqueType>(indexTechniqueType || IndexTechniqueType.HIGH_QUALITY);

    const [preProcessRules, setPreProcessRules] = useState<PreProcessingRule[]>([]);
    const [defaultConfig, setDefaultConfig] = useState<ProcessRules>();

    const [segmentationConfig, setSegmentationConfig] = useState<SegmentationConfig>();

    // 获取 rerankModel
    const {
        modelList: rerankModelList,
        defaultModel: rerankDefaultModel,
        currentModel: isRerankDefaultModelValid,
    } = useModelListAndDefaultModelAndCurrentProviderAndModel(ModelTypeEnum.rerank);
    // 获取 defaultRetrievalConfig
    const { data: defaultRetrievalConfig } = useRequest(fetchDefaultRetrievalConfig, { manual: false });
    // 设置 retrievalConfig
    const [retrievalConfig, setRetrievalConfig] = useState(currentDataset?.retrieval_model || defaultRetrievalConfig);
    useEffect(() => {
        if (!currentDataset?.retrieval_model && defaultRetrievalConfig) {
            defaultRetrievalConfig.reranking_model = {
                reranking_provider_name: rerankDefaultModel?.provider_name,
                reranking_model_name: rerankDefaultModel?.model,
                reranking_model_id: rerankDefaultModel?.id,
            };
            setRetrievalConfig({ ...defaultRetrievalConfig });
        }
    }, [rerankDefaultModel, defaultRetrievalConfig, currentDataset]);

    // const { modelList } = useModelListAndDefaultModel(ModelTypeEnum.textEmbedding);
    const { modelList: embeddingModelList, defaultModel: defaultEmbeddingModel } = useModelListAndDefaultModel(ModelTypeEnum.textEmbedding);
    const [embeddingModel, setEmbeddingModel] = useState<DefaultModel>({
        provider: currentDataset?.embedding_model_provider || defaultEmbeddingModel?.provider_name,
        model: currentDataset?.embedding_model || defaultEmbeddingModel?.model,
        modelId: currentDataset?.embedding_model_id || defaultEmbeddingModel?.id,
    });

    useEffect(() => {
        if (!currentDataset?.embedding_model && defaultEmbeddingModel) {
            setEmbeddingModel({
                provider: defaultEmbeddingModel.provider_name,
                model: defaultEmbeddingModel.model,
                modelId: defaultEmbeddingModel.id,
            });
        }
    }, [defaultEmbeddingModel, currentDataset]);

    const getIndexingTechnique = () => indexTechniqueType || indexType;

    const getProcessRule = () => {
        const processRules: ProcessRules = {
            mode: segmentationType,
            pre_processing_rules: defaultConfig?.pre_processing_rules || DEFAULT_PROCESS_RULE.pre_processing_rules,
            segmentation: defaultConfig?.segmentation || DEFAULT_PROCESS_RULE.segmentation,
        };
        if (segmentationType === SegmentationMode.CUSTOM) {
            processRules.pre_processing_rules = preProcessRules;
            processRules.segmentation = {
                ...segmentationConfig,
                delimiter: unescape(segmentationConfig.delimiter),
            };
        }
        return processRules;
    };

    const initDefaultRules = () => {
        if (segmentationType === SegmentationMode.CUSTOM) {
            setPreProcessRules(DEFAULT_PROCESS_RULE.pre_processing_rules);
            setSegmentationConfig(DEFAULT_PROCESS_RULE.segmentation);
        }
    };

    const getRules = async () => {
        try {
            const res = await fetchProcessRules();
            const { process_rules } = res;
            setSegmentationConfig({
                ...process_rules.segmentation,
                delimiter: escape(process_rules.segmentation.delimiter),
            });
            setPreProcessRules(process_rules.pre_processing_rules);
            setDefaultConfig(process_rules);
        } catch (err) {
            console.error('[StepTwo - getRules] err:', err);
            initDefaultRules();
        }
    };

    const getRulesFromDetail = () => {
        if (currentDataset) {
            const { process_rules } = currentDataset;
            setSegmentationConfig({
                ...process_rules.segmentation,
                delimiter: escape(process_rules.segmentation.delimiter),
            });
            setPreProcessRules(process_rules.pre_processing_rules);
            setDefaultConfig(process_rules);
            setSegmentationType(process_rules.mode);
        }
    };

    const resetRules = () => {
        if (defaultConfig) {
            setSegmentationConfig({
                ...defaultConfig.segmentation,
                delimiter: escape(defaultConfig.segmentation.delimiter),
            });
            setPreProcessRules(defaultConfig.pre_processing_rules);
        } else {
            initDefaultRules();
        }
    };

    const getSubmitParams = async () => {
        let params;
        const retrieval_sources = retrievalConfig.retrieval_sources.filter((item) => item.enabled);
        if (retrieval_sources.length === 0) {
            Message.error(t('datasetCreation.stepTwo.retrievalSourceTip'));
            return false;
        }
        const groupId = localStorage.getItem('group_id');
        const teamId = localStorage.getItem('team_id');
        if (isSetting) {
            params = {
                id: datasetId,
                process_rules: getProcessRule(),
                retrieval_model: retrievalConfig, // Readonly. Only Settings page changes are supported.
                embedding_model: embeddingModel.model, // Readonly
                embedding_model_provider: embeddingModel.provider, // Readonly
                group_id: groupId,
                team_id: teamId,
            };
        } else {
            params = {
                id: datasetId,
                // name: filePreviewInfo?.name || '未命名',
                // description: filePreviewInfo?.text?.slice(0, 200),
                embedding_model_provider: embeddingModel.provider,
                embedding_model: embeddingModel.model,
                indexing_technique: getIndexingTechnique(),
                process_rules: getProcessRule(),
                retrieval_model: retrievalConfig,
                group_id: groupId,
                team_id: teamId,
            };
            if (!datasetId) {
                // const res = await previewFile(fileList[0].file_id);
                params.name = fileList[0]?.name || datasetName;
                params.description = fileList[0]?.name || datasetName;
            }
        }
        return params;
    };

    useEffect(() => {
        console.log('retrievalConfig:', retrievalConfig);
    }, [retrievalConfig]);

    useEffect(() => {
        console.log('segmentationConfig:', segmentationConfig);
    }, [segmentationConfig]);

    useEffect(() => {
        console.log('preProcessRules:', preProcessRules);
    }, [preProcessRules]);

    const submitHandle = async () => {
        if (isSubmiting) return;
        setIsSubmiting(true);

        try {
            let res;
            const params = await getSubmitParams();
            if (!params) return false;

            if (!datasetId) {
                res = await createDataset(params);
            } else {
                res = await updateDataset(params);
            }

            if (!isSetting && dataSourceType !== DataSourceType.IMAGE_TEXT) {
                await startParseDocument({
                    datasetId: res?.id,
                    datasetName: res?.name,
                    fileIds: fileList.map((file: FileInfo) => file.file_id),
                });
            }

            updateIndexTypeCache && updateIndexTypeCache(indexType);
            updateCreateResultCache && updateCreateResultCache(res);

            mutateDatasetRes && mutateDatasetRes();
            onChangeStep && onChangeStep(+1);
            setFragmentPreviewVisible(false);
            isSetting && onSave && onSave();
        } catch (err) {
            // Message.error(err.message);
            console.error('[StepTwo - submitHandle] err:', err);
        } finally {
            setIsSubmiting(false);
        }
    };

    const onConfirmPreview = () => {
        setFragmentPreviewVisible(true);
    };

    const redirectSettingPage = () => {
        router.push(`/datasets/settings?datasetId=${datasetId}`);
    };

    useMount(() => {
        if (!isSetting) {
            getRules();
        } else {
            getRulesFromDetail();
        }
    });

    return (
        <div className={className}>
            <div className={style.stepContent}>
                <h2 className={style.stepContentHeader}>{t('datasetCreation.steps.two')}</h2>
                <div className={style.stepContentSection}>
                    <h3 className={style.stepContentSectionTitle}>{t('datasetCreation.stepTwo.segmentation')}</h3>
                    <div className={classNames(style.stepContentSectionBox)}>
                        <SegmentMethodConfig
                            onConfirmPreview={onConfirmPreview}
                            segmentationType={segmentationType}
                            onChangeType={setSegmentationType}
                            segmentationConfig={segmentationConfig}
                            preProcessRules={preProcessRules}
                            onChangePreProcessRule={setPreProcessRules}
                            onChangeConfig={setSegmentationConfig}
                            onResetRules={resetRules}
                        />
                    </div>
                </div>
                <div className={style.stepContentSection}>
                    <h3 className={style.stepContentSectionTitle}>{t('datasetCreation.stepTwo.indexMode')}</h3>
                    <div className={classNames(style.stepContentSectionBox)}>
                        <div className="w-1/2">
                            <RadioCard
                                className="bg-gray-75"
                                icon={<IconFolder className="w-5 h-5" />}
                                title={
                                    <div className="flex items-center">
                                        <span className="mr-2">{t('datasetCreation.stepTwo.qualified')}</span>
                                        <Tag color="blue" size="small" bordered>
                                            {t('datasetCreation.stepTwo.recommend')}
                                        </Tag>
                                    </div>
                                }
                                description={t('datasetCreation.stepTwo.qualifiedTip')}
                                isChosen={getIndexingTechnique() === IndexTechniqueType.HIGH_QUALITY}
                                onChosen={() => setIndexType(IndexTechniqueType.HIGH_QUALITY)}
                            />
                        </div>
                    </div>
                </div>
                {indexType === IndexTechniqueType.HIGH_QUALITY && (
                    <div className={style.stepContentSection}>
                        <h3 className={style.stepContentSectionTitle}>{t('datasetSettings.form.embeddingModel')}</h3>
                        <div className={classNames(style.stepContentSectionBox)}>
                            <ModelSelector
                                readonly={isSetting}
                                defaultModel={embeddingModel}
                                modelList={embeddingModelList}
                                onSelect={setEmbeddingModel}
                            />
                            <p className="mt-2 text-sm text-gray-550 leading-6">
                                {t('datasetCreation.stepTwo.indexSettingTip')}
                                <span className="text-primary-500 cursor-pointer" onClick={redirectSettingPage}>
                                    {t('datasetCreation.stepTwo.datasetSettingLink')}
                                </span>
                            </p>
                        </div>
                    </div>
                )}
                <div className={style.stepContentSection}>
                    <h3 className={style.stepContentSectionTitle}>{t('datasetSettings.form.retrievalSetting.title')}</h3>
                    <div className={classNames(style.stepContentSectionBox)}>
                        {/* 检索设置 */}
                        <RetrievalMethodConfig configValue={retrievalConfig} disabled={isSetting} onChange={setRetrievalConfig} />
                    </div>
                </div>
                {dataSourceType !== DataSourceType.IMAGE_TEXT && <PreprocessDocument fileList={fileList} />}
                {!isSetting ? (
                    <div className={style.stepAction}>
                        <Button className={style.stepActionBtn} type="outline" onClick={() => onChangeStep && onChangeStep(-1)}>
                            {t('datasetCreation.stepTwo.previousStep')}
                        </Button>
                        <Button className={style.stepActionBtn} type="primary" loading={isSubmiting} onClick={submitHandle}>
                            {t('datasetCreation.stepTwo.nextStep')}
                        </Button>
                    </div>
                ) : (
                    <div className={style.stepAction}>
                        <Button className={style.stepActionBtn} type="primary" loading={isSubmiting} onClick={submitHandle}>
                            {t('datasetCreation.stepTwo.save')}
                        </Button>
                        <Button className={style.stepActionBtn} type="outline" onClick={onCancel}>
                            {t('datasetCreation.stepTwo.cancel')}
                        </Button>
                    </div>
                )}
            </div>
            <Modal
                alignCenter={false}
                className={classNames(style.fragmentPreviewModal, 'fragment-preview-modal')}
                style={{ top: 150, right: -350 }}
                mask={false}
                title="分段预览"
                // visible={fragmentPreviewVisible}
                onCancel={() => setFragmentPreviewVisible(false)}
                autoFocus={false}
                focusLock={true}
                footer={null}
            >
                <div className="space-y-4">
                    <FragementCard seqNo={'001'} charsLength={'235'} content={'这是一段预览内容'} />
                    <FragementCard seqNo={'002'} charsLength={'66'} content={'这是一段预览内容'} />
                </div>
            </Modal>
        </div>
    );
};

export default StepTwo;
