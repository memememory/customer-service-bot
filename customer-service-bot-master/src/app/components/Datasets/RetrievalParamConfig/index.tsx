// 检索设置模块
import React, { FC, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Form, Input, Select, Slider, Button, Switch, Message } from '@arco-design/web-react';
import Tooltip from '@/app/components/Widget/Tooltip';
import ModelSelector from '@/app/components/ModelProvider/ModelSelector';
import { useModelList } from '@/app/components/ModelProvider/hooks';
import { ModelTypeEnum } from '@/types/model';

import { RETRIEVE_METHOD, RetrievalConfig, RetrievalSourcesEnum } from '@/types/app';
import { IconQuestionCircle } from '@arco-design/web-react/icon';

const FormItem = Form.Item;
const Option = Select.Option;

const rerankModeOptions = [{ provider: 'bge-reranker-large', model: 'bge-reranker-model' }];

type RetrievalParamConfigProps = {
    retrievalType?: string;
    value: RetrievalConfig;
    onChange: (value: RetrievalConfig) => void;
};

const RetrievalParamConfig: FC<RetrievalParamConfigProps> = ({ retrievalType, value, onChange }) => {
    const { t } = useTranslation();
    const isHybridSearch = retrievalType === RETRIEVE_METHOD.HYBRID;

    const { data: rerankModelList } = useModelList(ModelTypeEnum.rerank);

    const retrievalSourcesMap = useMemo(() => {
        const sourcesMap = {};
        value.retrieval_sources?.forEach((item) => {
            sourcesMap[item.id] = item.enabled;
        });
        return sourcesMap;
    }, [value]);

    const onChangeRetrievalSource = (id: string, enabled: boolean) => {
        const sources = [...value.retrieval_sources];
        const index = sources.findIndex((item) => item.id === id);
        if (index !== -1) {
            sources[index].enabled = enabled;
            onChange({ ...value, retrieval_sources: sources });
        } else {
            sources.push({ id, enabled });
        }
        // sources 中至少有一个 enabled 为 true，否则提示
        if (sources.some((item) => item.enabled)) {
            onChange({ ...value, retrieval_sources: sources });
        } else {
            Message.error(t('datasetCreation.stepTwo.retrievalSourceTip'));
        }
    };

    return (
        <Form className="px-[60px]" style={{ width: '100%' }} autoComplete="off" layout="vertical">
            {!isHybridSearch && (
                <div className="mb-4">
                    <div className="block mb-2 text-sm leading-[22px] cursor-default">
                        <Switch
                            size="small"
                            defaultChecked={value.reranking_enable}
                            onChange={(checked) => onChange({ ...value, reranking_enable: checked })}
                        />
                        <span className="ml-2">{t('common.modelProvider.rerankModel.key')}</span>
                        <Tooltip popupContent={<div className="max-w-[200px]">{t('common.modelProvider.rerankModel.tip')}</div>}>
                            <IconQuestionCircle className="ml-1 w-4 h-4 !text-gray-400 hover:!text-gray-500" />
                        </Tooltip>
                    </div>
                    <ModelSelector
                        readonly={!value.reranking_enable}
                        defaultModel={{
                            provider: value.reranking_model.reranking_provider_name,
                            model: value.reranking_model.reranking_model_name,
                            modelId: value.reranking_model.reranking_model_id,
                        }}
                        modelList={rerankModelList}
                        onSelect={(model) => {
                            onChange({
                                ...value,
                                reranking_model: {
                                    reranking_provider_name: model.provider,
                                    reranking_model_name: model.model,
                                    reranking_model_id: model.modelId,
                                },
                            });
                        }}
                    />
                    {/* <Select
                        placeholder={t('common.placeholder.select')}
                        labelInValue={true}
                        value={value.reranking_model.reranking_model_name}
                        disabled={!value.reranking_enable}
                        onChange={(val) => {
                            onChange({
                                ...value,
                                reranking_model: {
                                    reranking_provider_name: val.label,
                                    reranking_model_name: val.value,
                                },
                            });
                        }}
                    >
                        {rerankModeOptions.map((item) => (
                            <Option key={item.model} value={item.model}>
                                {item.provider}
                            </Option>
                        ))}
                    </Select> */}
                </div>
            )}
            {!isHybridSearch && (
                <>
                    <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="text-sm leading-[22px] cursor-default">
                            <div className="flex items-center mb-1">
                                <Switch
                                    size="small"
                                    defaultChecked={retrievalSourcesMap[RetrievalSourcesEnum.CHUNK]}
                                    onChange={(checked) => onChangeRetrievalSource(RetrievalSourcesEnum.CHUNK, checked)}
                                />
                                <span className="ml-2 text-neutral-850">{t('appDebug.datasetConfig.chunk')}</span>
                            </div>
                            <div className="text-black/45">{t('appDebug.datasetConfig.chunkTip')}</div>
                        </div>
                        <div className="basis-7/12 shrink-0 text-sm leading-[22px] cursor-default">
                            <div className="flex items-center mb-1">
                                <Switch
                                    size="small"
                                    defaultChecked={retrievalSourcesMap[RetrievalSourcesEnum.FULL_TEXT]}
                                    onChange={(checked) => onChangeRetrievalSource(RetrievalSourcesEnum.FULL_TEXT, checked)}
                                />
                                <span className="ml-2 text-neutral-850">{t('appDebug.datasetConfig.fullText')}</span>
                            </div>
                            <div className="text-black/45">{t('appDebug.datasetConfig.fullTextTip')}</div>
                        </div>
                    </div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="text-sm leading-[22px] cursor-default">
                            <div className="flex items-center mb-1">
                                <Switch
                                    size="small"
                                    defaultChecked={retrievalSourcesMap[RetrievalSourcesEnum.QUESTION]}
                                    onChange={(checked) => onChangeRetrievalSource(RetrievalSourcesEnum.QUESTION, checked)}
                                />
                                <span className="ml-2 text-neutral-850">{t('appDebug.datasetConfig.question')}</span>
                            </div>
                            <div className="text-black/45">{t('appDebug.datasetConfig.questionTip')}</div>
                        </div>
                        <div className="basis-7/12 shrink-0 text-sm leading-[22px] cursor-default">
                            <div className="flex items-center mb-1">
                                <Switch
                                    size="small"
                                    defaultChecked={retrievalSourcesMap[RetrievalSourcesEnum.ANSWER]}
                                    onChange={(checked) => onChangeRetrievalSource(RetrievalSourcesEnum.ANSWER, checked)}
                                />
                                <span className="ml-2 text-neutral-850">{t('appDebug.datasetConfig.answer')}</span>
                            </div>
                            <div className="text-black/45">{t('appDebug.datasetConfig.answerTip')}</div>
                        </div>
                    </div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="text-sm leading-[22px] cursor-default">
                            <div className="flex items-center mb-1">
                                <Switch
                                    size="small"
                                    defaultChecked={retrievalSourcesMap[RetrievalSourcesEnum.SIMILAR_QUESTIONS]}
                                    onChange={(checked) => onChangeRetrievalSource(RetrievalSourcesEnum.SIMILAR_QUESTIONS, checked)}
                                />
                                <span className="ml-2 text-neutral-850">{t('appDebug.datasetConfig.similarQuestions')}</span>
                            </div>
                            <div className="text-black/45">{t('appDebug.datasetConfig.similarQuestionsTip')}</div>
                        </div>
                    </div>
                </>
            )}
            <div className="mb-4">
                <div className="block mb-2 text-sm leading-[22px] cursor-default">
                    <span>{t('appDebug.datasetConfig.top_k')}</span>
                    <Tooltip popupContent={<div className="max-w-[200px]">{t('appDebug.datasetConfig.top_kTip')}</div>}>
                        <IconQuestionCircle className="ml-1 w-4 h-4 !text-gray-400 hover:!text-gray-500" />
                    </Tooltip>
                </div>
                <Slider
                    defaultValue={value.top_k}
                    onChange={(val) => onChange({ ...value, top_k: val as number })}
                    max={10}
                    showInput={{
                        hideControl: false,
                        style: { width: 88 },
                    }}
                />
            </div>
            <div className="mb-4">
                <div className="block mb-2 text-sm leading-[22px] cursor-default">
                    <Switch
                        size="small"
                        defaultChecked={value.score_threshold_enabled}
                        onChange={(checked) => onChange({ ...value, score_threshold_enabled: checked })}
                    />
                    <span className="ml-2">{t('appDebug.datasetConfig.score_threshold')}</span>
                    <Tooltip popupContent={<div className="max-w-[200px]">{t('appDebug.datasetConfig.score_thresholdTip')}</div>}>
                        <IconQuestionCircle className="ml-1 w-4 h-4 !text-gray-400 hover:!text-gray-500" />
                    </Tooltip>
                </div>
                <Slider
                    defaultValue={value.score_threshold}
                    disabled={!value.score_threshold_enabled}
                    onChange={(val) => onChange({ ...value, score_threshold: val as number })}
                    max={1}
                    step={0.01}
                    showInput={{
                        hideControl: false,
                        style: { width: 88 },
                    }}
                />
            </div>
        </Form>
    );
};

export default RetrievalParamConfig;
