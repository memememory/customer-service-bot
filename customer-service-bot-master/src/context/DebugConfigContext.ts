import { createContext, useContext } from 'use-context-selector';
import { DEFAULT_AGENT_SETTING, DEFAULT_CHAT_PROMPT_CONFIG, DEFAULT_COMPLETION_PROMPT_CONFIG, RESPONSE_MODE_DEFAULT } from '@/config';
import { ModelModeType, RETRIEVE_TYPE } from '@/types/app';
import { DatasetInfo, McpInfo } from '@/types/datasets';
import { DatasetConfigs, ChatPromptConfig, CompletionPromptConfig, Inputs, ResponseModeConfig, ResponseModeEnum } from '@/types/debug';
import { FormValue } from '@/types/model';
import {
    PromptMode,
    ModelConfig,
    PromptConfig,
    BlockStatus,
    SuggestedQuestionsAfterAnswerConfig,
    CitationConfig,
    PersonalizationConfig,
    SpeechToTextConfig,
    TextToSpeechConfig,
    ModerationConfig,
} from '@/types/debug';

type IDebugConfiguration = {
    appId: string;
    isAPIKeySet: boolean;
    isTrailFinished: boolean;
    mode: string;
    isAdvancedMode: boolean;
    isAgent: boolean;
    promptMode: PromptMode;
    setPromptMode: (promptMode: PromptMode) => void;
    // model_config
    modelConfig: ModelConfig;
    setModelConfig: (modelConfig: ModelConfig) => void;
    // hasSetBlockStatus: BlockStatus;
    chatPromptConfig: ChatPromptConfig;
    // dataset config
    datasetList: DatasetInfo[];
    setDatasetList: (dataset: DatasetInfo[]) => void;
    //工具信息
    toolsList: McpInfo[];
    setToolsList: (dataset: McpInfo[]) => void;
    // 工具
    showSelectDataset: () => void;
    datasetConfigs: DatasetConfigs;
    setDatasetConfigs: (datasetConfigs: DatasetConfigs) => void;
    // response mode config
    responseModeConfigs: ResponseModeConfig;
    setResponseModeConfigs: (responseModeConfigs: ResponseModeConfig) => void;
    formattingChanged: boolean;
    setFormattingChanged: (formattingChanged: boolean) => void;
    completionPromptConfig: CompletionPromptConfig;
    prevPromptConfig: PromptConfig;
    setPrevPromptConfig: (prevPromptConfig: PromptConfig) => void;
    // feature
    introduction: string;
    setIntroduction: (introduction: string) => void;
    suggestedQuestions: string[];
    setSuggestedQuestions: (questions: string[]) => void;
    suggestedQuestionsAfterAnswerConfig: SuggestedQuestionsAfterAnswerConfig;
    setSuggestedQuestionsAfterAnswerConfig: (suggestedQuestionsAfterAnswerConfig: SuggestedQuestionsAfterAnswerConfig) => void;
    citationConfig: CitationConfig;
    setCitationConfig: (citationConfig: CitationConfig) => void;
    personalizationConfig: PersonalizationConfig;
    setPersonalizationConfig: (personalizationConfig: PersonalizationConfig) => void;
    // annotationConfig: AnnotationReplyConfig
    // setAnnotationConfig: (annotationConfig: AnnotationReplyConfig) => void
    moderationConfig: ModerationConfig;
    setModerationConfig: (moderationConfig: ModerationConfig) => void;
    speechToTextConfig: SpeechToTextConfig;
    setSpeechToTextConfig: (speechToTextConfig: SpeechToTextConfig) => void;
    textToSpeechConfig: TextToSpeechConfig;
    setTextToSpeechConfig: (textToSpeechConfig: TextToSpeechConfig) => void;

    inputs: Inputs;
    setInputs: (inputs: Inputs) => void;

    // Belows are draft infos
    completionParams: FormValue;
    setCompletionParams: (completionParams: FormValue) => void;

    rerankSettingModalOpen: boolean;
    setRerankSettingModalOpen: (rerankSettingModalOpen: boolean) => void;
};

const DebugConfigurationContext = createContext<IDebugConfiguration>({
    appId: '',
    isAPIKeySet: false,
    isTrailFinished: false,
    mode: '',
    isAdvancedMode: false,
    isAgent: false,
    promptMode: PromptMode.simple,
    setPromptMode: () => {},
    modelConfig: {
        bot_id: '',
        provider: 'OPENAI', // 'OPENAI'
        modelId: 'gpt-3.5-turbo', // 'gpt-3.5-turbo'
        modelName: 'gpt-3.5-turbo',
        mode: ModelModeType.Unset,
        configs: {
            prompt_template: '',
            //   prompt_variables: [],
        },
        datasetList: [],
        response_mode_configs: null,
        opening_statement: null,
        retriever_resource: null,
        personalization_config: null,
        suggested_questions_after_answer: null,
        more_like_this: null,
        speech_to_text: null,
        text_to_speech: null,
        sensitive_word_avoidance: null,
        agentConfig: DEFAULT_AGENT_SETTING,
        model_id: '',
        model: null,
        pre_prompt: '',
        completion_params: null,
        tts_model: null,
        asr_model: null,
        status: '',
        toolsList: [],
        voice_chat_config: null,
        tools_config: null,
        dataset_configs: null,
    },
    setModelConfig: () => {},
    // hasSetBlockStatus: {
    //     context: false,
    //     history: false,
    //     query: false,
    // },
    chatPromptConfig: DEFAULT_CHAT_PROMPT_CONFIG,
    datasetList: [],
    setDatasetList: () => {},
    showSelectDataset: () => {},
    datasetConfigs: {
        retrieval_model: RETRIEVE_TYPE.multiWay,
        reranking_enable: false,
        reranking_model: {
            reranking_provider_name: '',
            reranking_model_name: '',
        },
        top_k: 2,
        score_threshold_enabled: false,
        score_threshold: 0.7,
        datasets: [],
    },
    // 工具
    toolsList: [],
    setToolsList: () => {},
    // 工具
    setDatasetConfigs: () => {},
    responseModeConfigs: {
        enabled: true,
        type: ResponseModeEnum.RAG_MODE,
        qa_config: RESPONSE_MODE_DEFAULT.qa_config,
    },
    setResponseModeConfigs: () => {},
    formattingChanged: false,
    setFormattingChanged: () => {},
    completionPromptConfig: DEFAULT_COMPLETION_PROMPT_CONFIG,
    prevPromptConfig: {
        prompt_template: '',
        // prompt_variables: [],
    },
    setPrevPromptConfig: () => {},
    introduction: '',
    setIntroduction: () => {},
    suggestedQuestions: [],
    setSuggestedQuestions: () => {},
    suggestedQuestionsAfterAnswerConfig: {
        enabled: false,
    },
    setSuggestedQuestionsAfterAnswerConfig: () => {},
    citationConfig: {
        enabled: false,
    },
    setCitationConfig: () => {},
    personalizationConfig: {
        enabled: false,
        agent_character: '',
        service_scope: '',
        default_answer: '',
    },
    setPersonalizationConfig: () => {},
    moderationConfig: {
        enabled: false,
    },
    speechToTextConfig: {
        enabled: false,
    },
    setSpeechToTextConfig: () => {},
    textToSpeechConfig: {
        enabled: false,
    },
    setTextToSpeechConfig: () => {},
    setModerationConfig: () => {},

    inputs: {},
    setInputs: () => {},

    completionParams: {
        max_tokens: 16,
        temperature: 1, // 0-2
        top_p: 1,
        presence_penalty: 1, // -2-2
        frequency_penalty: 1, // -2-2
    },
    setCompletionParams: () => {},

    rerankSettingModalOpen: false,
    setRerankSettingModalOpen: () => {},
});

export const useDebugConfigContext = () => useContext(DebugConfigurationContext);

export default DebugConfigurationContext;
