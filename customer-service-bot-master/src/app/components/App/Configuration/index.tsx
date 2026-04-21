'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'next/navigation';
import { useBoolean, useGetState, useMount } from 'ahooks';
import { isEqual } from 'lodash-es';
import { produce } from 'immer';
import { useShallow } from 'zustand/react/shallow';

import { Button, Message } from '@arco-design/web-react';
import { IconDown } from '@arco-design/web-react/icon';
import Loading from '@/app/components/Widget/Loading';

import { DEFAULT_AGENT_SETTING, DATASET_DEFAULT, RESPONSE_MODE_DEFAULT } from '@/config';
import useAdvancedPromptConfig from './hooks/useAdvancedPromptConfig';

import useRequest from '@/hooks/useRequest';
import { fetchAppInfo, fetchAppModelConfig, updateAppModelConfig } from '@/services/app';
import { fetchDatasetList } from '@/services/datasets';
import { useAppStore } from '@/stores/app';

import { AppType, ModelModeType, RETRIEVE_TYPE } from '@/types/app';
import { DatasetInfo, McpInfo } from '@/types/datasets';
import { Inputs, ModelConfigResponse } from '@/types/debug';
import { FormValue, ModelTypeEnum, ModelStatusEnum } from '@/types/model';
import {
    PromptMode,
    PromptConfig,
    ModelConfig,
    DatasetConfigs,
    ResponseModeEnum,
    ResponseModeConfig,
    SuggestedQuestionsAfterAnswerConfig,
    CitationConfig,
    PersonalizationConfig,
    MoreLikeThisConfig,
    SpeechToTextConfig,
    TextToSpeechConfig,
    ModerationConfig,
} from '@/types/debug';
import { ModelAndParameter } from '@/app/components/App/Configuration/DebugView/types';

import { useProviderContext } from '@/context/ProviderContext';
import ConfigContext from '@/context/DebugConfigContext';
import { getSelectedDatasetsMode, getMultipleRetrievalConfig } from '@/app/components/Workflow/Nodes/KnowledgeRetrieval/utils';
import ModelParameterPanel from '@/app/components/ModelProvider/ModelParameterPanel';
import AppPublisher from '@/app/components/App/AppPublisher';
import SelectDatasetModal from './ConfigDataset/SelectDatasetModal';
import AppKeyModal from '@/app/components/App/AppKeyModal';
import AppConfig from './AppConfig';
import DebugView from './DebugView';

type PublishConfig = {
    modelConfig: ModelConfig;
    completionParams: FormValue;
};

import {
    // useDebugWithSingleOrMultipleModel,
    useFormattingChangedDispatcher,
} from './DebugView/hooks';

const AppConfiguration = () => {
    const { t } = useTranslation();
    const debugWithMultipleModel = false;

    const searchParams = useSearchParams();
    const appId = searchParams.get('appId');

    const { appDetail, setAppSiderbarExpand } = useAppStore(
        useShallow((state) => ({
            appDetail: state.appDetail,
            setAppSiderbarExpand: state.setAppSiderbarExpand,
        }))
    );
    const [modelConfigRes, setModelConfigRes] = useState<ModelConfigResponse | null>(null);

    const [mode, setMode] = useState('');
    const [publishedConfig, setPublishedConfig] = useState<PublishConfig | null>(null);

    const formattingChangedDispatcher = useFormattingChangedDispatcher();

    const [formattingChanged, setFormattingChanged] = useState(false);

    const [modelConfig, setModelConfig] = useState<ModelConfig>({
        bot_id: '',
        provider: 'openai_api_compatible',
        modelName: '',
        model_id: '',
        model: null,
        modelId: '',
        mode: ModelModeType.Unset,
        configs: {
            prompt_template: '',
            //   prompt_variables: [] as PromptVariable[],
        },
        datasetList: [],
        response_mode_configs: null,
        opening_statement: '',
        more_like_this: null,
        suggested_questions_after_answer: null,
        speech_to_text: null,
        text_to_speech: null,
        retriever_resource: null,
        personalization_config: null,
        sensitive_word_avoidance: null,
        agentConfig: DEFAULT_AGENT_SETTING,
        pre_prompt: '',
        completion_params: null,
        tts_model: null,
        asr_model: null,
        status: '',
        toolsList: [], // 工具
        voice_chat_config: null,
        tools_config: null,
        dataset_configs: null,
    });

    const modelModeType = modelConfig.mode;
    const modeModeTypeRef = useRef(modelModeType);
    useEffect(() => {
        modeModeTypeRef.current = modelModeType;
    }, [modelModeType]);

    const [datasetConfigs, setDatasetConfigs] = useState<DatasetConfigs>({
        retrieval_model: RETRIEVE_TYPE.multiWay,
        reranking_enable: false,
        reranking_model: {
            reranking_provider_name: '',
            reranking_model_name: '',
        },
        top_k: DATASET_DEFAULT.top_k,
        score_threshold_enabled: false,
        score_threshold: DATASET_DEFAULT.score_threshold,
        datasets: [],
    });

    const [datasetList, setDatasetList] = useState<DatasetInfo[]>([]);
    const [toolsList, setToolsList] = useState<McpInfo[]>([]);
    const selectedIds = datasetList.map((item) => item.id);
    const [rerankSettingModalOpen, setRerankSettingModalOpen] = useState(false);
    const handleSelect = (dataList: DatasetInfo[]) => {
        if (
            isEqual(
                dataList.map((item) => item.id),
                datasetList.map((item) => item.id)
            )
        ) {
            hideSelectDataset();
            return;
        }
        formattingChangedDispatcher();

        let newDatasets = dataList;
        if (dataList.find((item) => !item.name)) {
            // has not loaded selected dataset
            const newSelected = produce(dataList, (draft: any) => {
                dataList.forEach((item, index) => {
                    if (!item.name) {
                        // not fetched database
                        const newItem = datasetList.find((i) => i.id === item.id);
                        if (newItem) {
                            draft[index] = newItem;
                        }
                    }
                });
            });
            setDatasetList(newSelected);
            newDatasets = newSelected;
        } else {
            setDatasetList(dataList);
        }
        hideSelectDataset();

        const { allEconomic, mixtureHighQualityAndEconomic, inconsistentEmbeddingModel } = getSelectedDatasetsMode(newDatasets);
        if (allEconomic || mixtureHighQualityAndEconomic || inconsistentEmbeddingModel) setRerankSettingModalOpen(true);
        const { datasets, retrieval_model, score_threshold_enabled, ...restConfigs } = datasetConfigs;
        const retrievalConfig = getMultipleRetrievalConfig(
            {
                top_k: restConfigs.top_k,
                score_threshold: restConfigs.score_threshold,
                reranking_model: restConfigs.reranking_model && {
                    provider: restConfigs.reranking_model.reranking_provider_name,
                    model: restConfigs.reranking_model.reranking_model_name,
                },
                reranking_mode: restConfigs.reranking_mode,
                // weights: restConfigs.weights,
                reranking_enable: restConfigs.reranking_enable,
            },
            newDatasets
        );

        setDatasetConfigs({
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

    const [inputs, setInputs] = useState<Inputs>({});
    const [query, setQuery] = useState('');

    const [completionParams, doSetCompletionParams] = useState<FormValue>({});
    const [_, setTempStop, getTempStop] = useGetState<string[]>([]);
    const setCompletionParams = (value: FormValue) => {
        const params = { ...value };
        if ((!params.stop || params.stop.length === 0) && modeModeTypeRef.current === ModelModeType.Completion) {
            params.stop = getTempStop();
            setTempStop([]);
        }
        doSetCompletionParams(params);
    };

    const [responseModeConfigs, setResponseModeConfigs] = useState<ResponseModeConfig>({
        enabled: true,
        type: ResponseModeEnum.RAG_MODE,
        qa_config: RESPONSE_MODE_DEFAULT.qa_config,
    });

    const [introduction, setIntroduction] = useState<string>('');
    const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
    const [suggestedQuestionsAfterAnswerConfig, setSuggestedQuestionsAfterAnswerConfig] = useState<SuggestedQuestionsAfterAnswerConfig>({
        enabled: false,
    });
    const [citationConfig, setCitationConfig] = useState<CitationConfig>({
        enabled: false,
    });

    const [personalizationConfig, setPersonalizationConfig] = useState<PersonalizationConfig>({
        enabled: false,
        agent_character: '',
        service_scope: '',
        default_answer: '',
    });

    const [moreLikeThisConfig, setMoreLikeThisConfig] = useState<MoreLikeThisConfig>({
        enabled: false,
    });
    const [speechToTextConfig, setSpeechToTextConfig] = useState<SpeechToTextConfig>({
        enabled: false,
    });
    const [textToSpeechConfig, setTextToSpeechConfig] = useState<TextToSpeechConfig>({
        enabled: false,
        voice: '',
        language: '',
    });

    const [moderationConfig, setModerationConfig] = useState<ModerationConfig>({
        enabled: false,
    });

    // Prompt Mode
    const [promptMode, doSetPromptMode] = useState(PromptMode.simple);
    const isAdvancedMode = promptMode === PromptMode.advanced;
    const [canReturnToSimpleMode, setCanReturnToSimpleMode] = useState(true);
    const setPromptMode = async (mode: PromptMode) => {
        // if (mode === PromptMode.advanced) {
        //     await migrateToDefaultPrompt()
        //     setCanReturnToSimpleMode(true)
        // }

        doSetPromptMode(mode);
    };

    const [prevPromptConfig, setPrevPromptConfig] = useState<PromptConfig>({
        prompt_template: '',
        // prompt_variables: [],
    });

    const { chatPromptConfig, setChatPromptConfig, completionPromptConfig, setCompletionPromptConfig } = useAdvancedPromptConfig({
        appMode: mode,
        modelName: modelConfig.modelName,
        promptMode,
        modelModeType,
        prePrompt: modelConfig.configs.prompt_template,
        hasSetDataSet: datasetList.length > 0,
        onUserChangedPrompt: () => {
            setCanReturnToSimpleMode(false);
        },
        completionParams,
        setCompletionParams,
        setStop: setTempStop,
    });

    const [isShowSelectDataSet, { setTrue: showSelectDataset, setFalse: hideSelectDataset }] = useBoolean(false);
    const [appKeyModalVisible, { setTrue: showAppKeyModal, setFalse: hideAppKeyModal }] = useBoolean(false);

    const syncToPublishedConfig = (_publishedConfig: PublishConfig) => {
        const modelConfig = _publishedConfig.modelConfig;

        setModelConfig(_publishedConfig.modelConfig);
        setCompletionParams(_publishedConfig.completionParams);
        setDatasetList(modelConfig.datasetList || []);
        // feature
        setIntroduction(modelConfig.opening_statement!);
        setSuggestedQuestionsAfterAnswerConfig(
            modelConfig.suggested_questions_after_answer || {
                enabled: false,
            }
        );
        setSuggestedQuestionsAfterAnswerConfig(
            modelConfig.suggested_questions_after_answer || {
                enabled: false,
            }
        );
        // setSpeechToTextConfig(modelConfig.speech_to_text || {
        //     enabled: false,
        // });
        // setTextToSpeechConfig(modelConfig.text_to_speech || {
        //     enabled: false,
        //     voice: '',
        //     language: '',
        // });
        setCitationConfig(
            modelConfig.retriever_resource || {
                enabled: false,
            }
        );
    };

    const [loading, setLoading] = useState(false);
    useMount(async () => {
        setLoading(true);
        // const res = await fetchAppDetail({ appId });
        const modelConfigId = appDetail?.bot_model_config_id;
        const modelConfig = await fetchAppModelConfig({ id: modelConfigId });
        setModelConfigRes(modelConfig);

        const promptMode = modelConfig.prompt_type === PromptMode.advanced ? PromptMode.advanced : PromptMode.simple;
        doSetPromptMode(promptMode);

        let datasets: any = [];
        if (modelConfig.dataset_configs.datasets?.length > 0) {
            datasets = modelConfig.dataset_configs?.datasets;
        }

        if (datasetList && datasets?.length && datasets?.length > 0) {
            const groupId = localStorage.getItem('group_id');
            const teamId = localStorage.getItem('team_id');
            const { list: datasetsWithDetail } = await fetchDatasetList({
                group_id: groupId,
                team_id: teamId,
                offset: 0,
                limit: datasets.length,
                ids: datasets.map((item) => item.id),
            });
            datasets = datasetsWithDetail;
            setDatasetList(datasets);
        }

        //工具
        let tools: any = [];
        if (modelConfig.tools_config && modelConfig.tools_config?.mcp_servers?.length > 0) {
            tools = modelConfig.tools_config.mcp_servers;
        }
        setToolsList(tools);

        if (modelConfig.response_mode_configs) {
            setResponseModeConfigs(modelConfig.response_mode_configs);
        }

        setIntroduction(modelConfig.opening_statement);
        setSuggestedQuestions(modelConfig.suggested_questions || []);

        if (modelConfig.suggested_questions_after_answer) {
            setSuggestedQuestionsAfterAnswerConfig(modelConfig.suggested_questions_after_answer);
        }

        if (modelConfig.retriever_resource) {
            setCitationConfig(modelConfig.retriever_resource);
        }

        // 数据迁移：如果 personalization_config 为空但 pre_prompt 有值，迁移到 agent_character
        let finalPersonalizationConfig = modelConfig.personalization_config || {
            enabled: false,
            agent_character: '',
            service_scope: '',
            default_answer: '',
        };

        // 如果旧数据有 pre_prompt 但 personalization_config.agent_character 为空，则迁移
        if (modelConfig.pre_prompt && !finalPersonalizationConfig.agent_character) {
            finalPersonalizationConfig = {
                ...finalPersonalizationConfig,
                agent_character: modelConfig.pre_prompt,
                enabled: true, // 自动启用
            };
        }

        setPersonalizationConfig(finalPersonalizationConfig);

        if (modelConfig.sensitive_word_avoidance) {
            setModerationConfig(modelConfig.sensitive_word_avoidance);
        }

        // if (modelConfig.external_data_tools) {
        //     setExternalDataToolsConfig(modelConfig.external_data_tools)
        // }

        const model = modelConfig.model;

        const config = {
            modelConfig: {
                provider: model.provider,
                mode: model.mode,
                modelName: model.name,
                modelId: modelConfig.model_id,
                configs: {
                    prompt_template: modelConfig.pre_prompt || '',
                },
                datasetList: datasets || [],
                response_mode_configs: modelConfig.response_mode_configs,
                opening_statement: modelConfig.opening_statement,
                more_like_this: modelConfig.more_like_this,
                suggested_questions_after_answer: modelConfig.suggested_questions_after_answer,
                speech_to_text: modelConfig.speech_to_text,
                text_to_speech: modelConfig.text_to_speech,
                retriever_resource: modelConfig.retriever_resource,
                personalization_config: modelConfig.personalization_config,
                sensitive_word_avoidance: modelConfig.sensitive_word_avoidance,
                // external_data_tools: modelConfig.external_data_tools,
                agentConfig: DEFAULT_AGENT_SETTING,
            } as ModelConfig,
            completionParams: model.completion_params,
        };

        syncToPublishedConfig(config);
        setPublishedConfig(config);
        setDatasetConfigs({
            retrieval_model: RETRIEVE_TYPE.multiWay,
            ...modelConfig.dataset_configs,
        });
        setLoading(false);
    });

    const setModel = async ({
        modelId,
        modelName,
        provider,
        mode: modeMode,
        features,
    }: {
        modelId: string;
        modelName: string;
        provider: string;
        mode: string;
        features: string[];
    }) => {
        // if (isAdvancedMode) {
        //     const appMode = mode
        //     if (modeMode === ModelModeType.completion) {
        //         if (appMode !== AppType.completion) {
        //             if (!completionPromptConfig.prompt?.text || !completionPromptConfig.conversation_histories_role.assistant_prefix || !completionPromptConfig.conversation_histories_role.user_prefix)
        //                 await migrateToDefaultPrompt(true, ModelModeType.completion)
        //         }
        //         else {
        //             if (!completionPromptConfig.prompt?.text)
        //                 await migrateToDefaultPrompt(true, ModelModeType.completion)
        //         }
        //     }
        //     if (modeMode === ModelModeType.chat) {
        //         if (chatPromptConfig.prompt.length === 0)
        //             await migrateToDefaultPrompt(true, ModelModeType.chat)
        //     }
        // }

        const newModelConfig = produce(modelConfig, (draft: ModelConfig) => {
            draft.provider = provider;
            draft.modelId = modelId;
            draft.modelName = modelName;
            draft.mode = modeMode as ModelModeType;
        });
        setModelConfig(newModelConfig);
        // setCompletionParams({}); 去掉清空数据

        // const supportVision = features && features.includes(ModelFeatureEnum.vision)
        // handleSetVisionConfig({
        //     ...visionConfig,
        //     enabled: supportVision,
        // }, true)
    };
    const { isAPIKeySet } = useProviderContext();

    const promptEmpty = (() => {
        if (mode !== AppType.Completion) return false;

        if (isAdvancedMode) {
            if (modelModeType === ModelModeType.Chat) {
                return chatPromptConfig.prompt.every(({ text }: any) => !text);
            } else {
                return !completionPromptConfig.prompt?.text;
            }
        } else {
            return !modelConfig.configs.prompt_template;
        }
    })();
    const onPublishApp = async (modelAndParameter?: ModelAndParameter, flag?: any) => {
        console.log('onPublish:', modelAndParameter, flag);
        const modelName = modelAndParameter?.model || modelConfig.modelName;
        const modelId = modelConfig.modelId;
        const promptTemplate = modelConfig.configs.prompt_template;
        if (promptEmpty) {
            Message.error(t('appDebug.otherError.promptNoBeEmpty'));
            return;
        }

        const postDatasets = datasetList.map(({ id }) => ({
            enabled: true,
            id,
        }));

        const payload: ModelConfigResponse = {
            id: modelConfigRes?.id,
            // Simple Mode prompt - 使用 personalizationConfig.agent_character
            pre_prompt: !isAdvancedMode ? (personalizationConfig.agent_character || '') : '',
            prompt_type: promptMode,
            chat_prompt_config: {},
            completion_prompt_config: {},
            user_input_form: [],
            // user_input_form: promptVariablesToUserInputsForm(promptVariables),
            // dataset_query_variable: contextVar || '',
            dataset_configs: {
                ...datasetConfigs,
                datasets: [...postDatasets],
            },
            response_mode_configs: responseModeConfigs,
            // feature
            opening_statement: introduction || '',
            retriever_resource: citationConfig,
            personalization_config: personalizationConfig,
            suggested_questions: suggestedQuestions || [],
            suggested_questions_after_answer: suggestedQuestionsAfterAnswerConfig,
            speech_to_text: speechToTextConfig, // Not supported yet
            text_to_speech: textToSpeechConfig, // Not supported yet
            more_like_this: moreLikeThisConfig, // Not supported yet
            sensitive_word_avoidance: moderationConfig,
            model: {
                provider: modelAndParameter?.provider || modelConfig.provider,
                name: modelName,
                mode: modelConfig.mode,
                completion_params: modelAndParameter?.parameters || (completionParams as any),
            },
            model_id: modelId,
            // agent_mode: {
            //   ...modelConfig.agentConfig,
            //   strategy: isFunctionCall ? AgentStrategy.functionCall : AgentStrategy.react,
            // },
            // file_upload: {
            //   image: visionConfig,
            // },
            status: flag === 'publish' ? 'normal' : modelConfig.status,
            tools_config: {
                mcp_servers: toolsList,
            },
        };
        await updateAppModelConfig(payload);
        const newModelConfig = produce(modelConfig, (draft: any) => {
            draft.opening_statement = introduction;
            // draft.more_like_this = moreLikeThisConfig;
            draft.suggested_questions_after_answer = suggestedQuestionsAfterAnswerConfig;
            // draft.speech_to_text = speechToTextConfig;
            // draft.text_to_speech = textToSpeechConfig;
            draft.retriever_resource = citationConfig;
            draft.personalization_config = personalizationConfig;
            draft.datasetList = datasetList;
        });

        setPublishedConfig({
            modelConfig: newModelConfig,
            completionParams,
        });

        Message.success(t('common.api.success'));
        setCanReturnToSimpleMode(false);
        return true;
    };

    useEffect(() => {
        console.log('datasetConfigs', datasetConfigs);
    }, [datasetConfigs]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loading />
            </div>
        );
    }

    return (
        <ConfigContext.Provider
            value={{
                appId,
                isAPIKeySet,
                isTrailFinished: false,
                isAdvancedMode,
                isAgent: false,
                mode,
                promptMode,
                setPromptMode,
                modelConfig,
                setModelConfig,
                // hasSetBlockStatus: {},
                datasetList,
                setDatasetList,
                toolsList,
                setToolsList,
                showSelectDataset,
                datasetConfigs,
                setDatasetConfigs,
                responseModeConfigs,
                setResponseModeConfigs,
                formattingChanged,
                setFormattingChanged,
                rerankSettingModalOpen,
                setRerankSettingModalOpen,

                prevPromptConfig,
                setPrevPromptConfig,

                introduction,
                setIntroduction,
                suggestedQuestions,
                setSuggestedQuestions,
                citationConfig,
                setCitationConfig,
                personalizationConfig,
                setPersonalizationConfig,
                suggestedQuestionsAfterAnswerConfig,
                setSuggestedQuestionsAfterAnswerConfig,
                speechToTextConfig,
                setSpeechToTextConfig,
                textToSpeechConfig,
                setTextToSpeechConfig,
                // moreLikeThisConfig,
                // setMoreLikeThisConfig,

                moderationConfig,
                setModerationConfig,
                // annotationConfig,
                // setAnnotationConfig,
                chatPromptConfig,
                completionPromptConfig,

                inputs,
                setInputs,
                // query,
                // setQuery,
                completionParams,
                setCompletionParams,
            }}
        >
            <>
                <div className="flex flex-col h-full">
                    <div className="relative flex grow h-[200px] pt-12">
                        <div className="absolute top-0 left-0 w-full">
                            <div className="flex justify-between items-center h-8">
                                <h1 className="text-base font-bold text-slate-850 m-0">{appDetail.name}</h1>
                                <div className="flex gap-x-2">
                                    <Button type="outline" onClick={showAppKeyModal}>
                                        {t('appApi.apiKeyModal.apiSecretKey')}
                                    </Button>
                                    <ModelParameterPanel
                                        mode={mode}
                                        isAdvancedMode={isAdvancedMode}
                                        provider={modelConfig.provider}
                                        modelId={modelConfig.modelId}
                                        modelName={modelConfig.modelName}
                                        setModel={setModel}
                                        completionParams={completionParams}
                                        onCompletionParamsChange={(newParams: FormValue) => setCompletionParams(newParams)}
                                        debugWithMultipleModel={debugWithMultipleModel}
                                    />
                                    <Button type="outline" onClick={() => onPublishApp()}>
                                        {t('common.operation.save')}
                                    </Button>
                                    <AppPublisher onPublish={onPublishApp} publishedTime={modelConfigRes?.updated_time} />
                                </div>
                            </div>
                        </div>
                        <div className="relative flex grow gap-x-8">
                            <div className={`flex flex-col shrink-0 w-full sm:w-1/2 h-full ${debugWithMultipleModel && 'max-w-[560px]'}`}>
                                <AppConfig />
                            </div>
                            <div className="relative flex flex-col w-1/2 h-full overflow-y-auto grow" style={{ borderColor: 'rgba(0, 0, 0, 0.02)' }}>
                                <DebugView
                                    isAPIKeySet={isAPIKeySet}
                                    onSetting={() => {}}
                                    inputs={inputs}
                                    accessToken={appDetail?.access_token}
                                    modelParameterParams={{
                                        setModel: setModel as any,
                                        onCompletionParamsChange: setCompletionParams,
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
                {isShowSelectDataSet && (
                    <SelectDatasetModal visible={isShowSelectDataSet} onClose={hideSelectDataset} selectedIds={selectedIds} onSelect={handleSelect} />
                )}
                {appKeyModalVisible && <AppKeyModal visible={appKeyModalVisible} appId={appId} onClose={hideAppKeyModal} />}
            </>
        </ConfigContext.Provider>
    );
};

export default AppConfiguration;
