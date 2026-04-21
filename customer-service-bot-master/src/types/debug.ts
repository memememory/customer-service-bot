import {
    ModelModeType,
    AgentStrategy,
    TtsAutoPlay,
    ToolItem,
    RetrievalConfig,
    RETRIEVE_TYPE,
    ConfigSwitch,
    RerankingModeEnum,
    WeightedScoreEnum,
    UserInputFormItem,
} from '@/types/app';

export type Inputs = Record<string, string | number | object>;

export enum PromptMode {
    simple = 'simple',
    advanced = 'advanced',
}

export enum PromptRole {
    system = 'system',
    user = 'user',
    assistant = 'assistant',
}

export type PromptConfig = {
    prompt_template: string;
    // prompt_variables: PromptVariable[]
};

export type PromptItem = {
    role?: PromptRole;
    text: string;
};

export type ChatPromptConfig = {
    prompt: PromptItem[];
};

export type ConversationHistoriesRole = {
    user_prefix: string;
    assistant_prefix: string;
};

export type CompletionPromptConfig = {
    prompt: PromptItem;
    conversation_histories_role: ConversationHistoriesRole;
};

export type BlockStatus = {
    context: boolean;
    history: boolean;
    query: boolean;
};

export type PromptVariable = {
    key: string;
    name: string;
    type: string; // "string" | "number" | "select",
    default?: string | number;
    required?: boolean;
    options?: string[];
    max_length?: number;
    is_context_var?: boolean;
    enabled?: boolean;
    config?: Record<string, any>;
    icon?: string;
    icon_background?: string;
};

export type CitationConfig = {
    enabled: boolean;
};

export type PersonalizationConfig = {
    enabled: boolean;
    agent_character: string;
    service_scope: string;
    default_answer: string;
};

export type SuggestedQuestionsAfterAnswerConfig = CitationConfig;
export type MoreLikeThisConfig = CitationConfig;
export type SpeechToTextConfig = CitationConfig;
export type TextToSpeechConfig = {
    enabled: boolean;
    voice?: string;
    language?: string;
    autoPlay?: TtsAutoPlay;
};

export type ModerationContentConfig = {
    enabled: boolean;
    preset_response?: string;
};

export type ModerationConfig = CitationConfig & {
    type?: string;
    config?: {
        keywords?: string;
        api_based_extension_id?: string;
        inputs_config?: ModerationContentConfig;
        outputs_config?: ModerationContentConfig;
    } & Partial<Record<string, any>>;
};

export enum ResponseModeEnum {
    RAG_MODE = 'rag_mode',
    RETRIEVAL_MODE = 'retrieval_mode',
    LLM_MODE = 'llm_mode',
    FAQ_MODE = 'llm_nlu_mode',
}

export type ResponseModeConfig = CitationConfig & {
    type?: ResponseModeEnum;
    qa_config?: {
        enabled: boolean;
        upper_threshold?: number;
        lower_threshold?: number;
    };
};

export type RetrieverResourceConfig = CitationConfig;
export type AgentConfig = {
    enabled: boolean;
    strategy: AgentStrategy;
    max_iteration: number;
    tools: ToolItem[];
};

// only frontend use.
export type ModelConfig = {
    bot_id: string;
    provider: string; // LLM Provider: for example "OPENAI"
    modelName: string;
    modelId: string;
    model_id: string;
    mode: any;
    model: any;
    configs: PromptConfig;
    opening_statement: string | null;
    more_like_this: MoreLikeThisConfig | null;
    suggested_questions_after_answer: SuggestedQuestionsAfterAnswerConfig | null;
    speech_to_text: SpeechToTextConfig | null;
    text_to_speech: TextToSpeechConfig | null;
    retriever_resource: RetrieverResourceConfig | null;
    personalization_config: PersonalizationConfig | null;
    sensitive_word_avoidance: ModerationConfig | null;
    response_mode_configs: ResponseModeConfig | null;
    datasetList: any[];
    agentConfig: AgentConfig;
    pre_prompt: string;
    completion_params: any;
    tts_model: any;
    asr_model: any;
    status: string;
    toolsList?: any[]; // 旧ragBot为支持mcp功能需要这个字段，后续放在voice_chat_config字段内
    voice_chat_config?: VoiceChatConfig | null;
    tools_config: {
        mcp_servers: any[];
    }; // mcp工具
    dataset_configs: {
        datasets: any[];
    }; //知识库
    version?: number;  // 版本号
};

export interface DatasetConfigs {
    retrieval_model: RETRIEVE_TYPE;
    reranking_enable: boolean;
    reranking_model: {
        reranking_provider_name?: string;
        reranking_model_name?: string;
    };
    top_k: number;
    score_threshold_enabled: boolean;
    score_threshold: number;
    datasets: {
        enabled: boolean;
        id: string;
    }[];
    reranking_mode?: RerankingModeEnum;
    weights?: {
        // weight_type: WeightedScoreEnum;
        vector_setting: {
            vector_weight: number;
            embedding_provider_name: string;
            embedding_model_name: string;
        };
        keyword_setting: {
            keyword_weight: number;
        };
    };
}

export type CompletionParams = {
    /** Maximum number of tokens in the answer message returned by Completion */
    max_tokens: number;
    /**
     * A number between 0 and 2.
     * The larger the number, the more random the result;
     * otherwise, the more deterministic.
     * When in use, choose either `temperature` or `top_p`.
     * Default is 1.
     */
    temperature: number;
    /**
     * Represents the proportion of probability mass samples to take,
     * e.g., 0.1 means taking the top 10% probability mass samples.
     * The determinism between the samples is basically consistent.
     * Among these results, the `top_p` probability mass results are taken.
     * When in use, choose either `temperature` or `top_p`.
     * Default is 1.
     */
    top_p: number;
    /** When enabled, the Completion Text will concatenate the Prompt content together and return it. */
    echo: boolean;
    /**
     * Specify up to 4 to automatically stop generating before the text specified in `stop`.
     * Suitable for use in chat mode.
     * For example, specify "Q" and "A",
     * and provide some Q&A examples as context,
     * and the model will give out in Q&A format and stop generating before Q&A.
     */
    stop: string[];
    /**
     * A number between -2.0 and 2.0.
     * The larger the value, the less the model will repeat topics and the more it will provide new topics.
     */
    presence_penalty: number;
    /**
     * A number between -2.0 and 2.0.
     * A lower setting will make the model appear less cultured,
     * always repeating expressions.
     * The difference between `frequency_penalty` and `presence_penalty`
     * is that `frequency_penalty` penalizes a word based on its frequency in the training data,
     * while `presence_penalty` penalizes a word based on its occurrence in the input text.
     */
    frequency_penalty: number;
};

/**
 * Model configuration. The backend type.
 */
export type Model = {
    /** LLM provider, e.g., OPENAI */
    provider: string;
    /** Model name, e.g, gpt-3.5.turbo */
    name: string;
    mode: ModelModeType;
    /** Default Completion call parameters */
    completion_params: CompletionParams;
};

export type ModelConfigResponse = {
    id: string;
    pre_prompt: string;
    prompt_type: PromptMode;
    chat_prompt_config: ChatPromptConfig | {};
    completion_prompt_config: CompletionPromptConfig | {};
    user_input_form: UserInputFormItem[];
    // dataset_query_variable?: string
    dataset_configs: DatasetConfigs;
    response_mode_configs: ResponseModeConfig | null;
    more_like_this: {
        enabled: boolean;
    };
    opening_statement: string;
    suggested_questions?: string[];
    suggested_questions_after_answer: {
        enabled: boolean;
    };
    speech_to_text: {
        enabled: boolean;
    };
    text_to_speech: {
        enabled: boolean;
        voice?: string;
        language?: string;
        // autoPlay?: TtsAutoPlay
    };
    retriever_resource: {
        enabled: boolean;
    };
    personalization_config: PersonalizationConfig;
    sensitive_word_avoidance: {
        enabled: boolean;
    };
    // annotation_reply?: AnnotationReplyConfig
    // agent_mode: {
    //   enabled: boolean
    //   strategy?: AgentStrategy
    //   tools: ToolItem[]
    // }
    model: Model;
    model_id: string;
    // file_upload?: {
    //   image: VisionSettings
    // }
    // files?: VisionFile[]
    created_time?: string;
    updated_time?: string;
    status: string;
    tools_config: any;
    version?: number; // 版本号
};
// 获取客户信息-ASR验证场景功能
export type CustomerInfoResponse = {
    /** LLM provider, e.g., OPENAI */
    customers: { id: string; precis: string; content: string }[];
};

// 音频试听入参
export type VoiceListenRequest = {
    model_id: string;
    voice_id: string;
    text: string;
    sample_rate: number;
    speech_rate: number;
    volume: number;
    language?: string;
};

// 聊天配置工具栏相关
export type VoiceChatConfig = {
    bg_noise: {
        // 背景音
        enabled: boolean; // 开关
        noise_file?: string; // 背景音文件 暂时界面上不配
        mix_ratio: number; //混合比例
    };
    open_words: {
        // 开场白
        enabled: boolean; // 开关
        say_words: string[]; // 开场白文案
        wait_time_since_connected: number; // 接通后多久开始开场白ms级别  暂时界面上不配
    };
    farewell: {
        // 结束语
        enabled: boolean; // 开关
        texts: string[]; // 结束语文案
    };
    silence_ask: {
        // 沉默追问
        enabled: boolean; // 开关
        wait_time_since_last_words: number; // 沉默多久进行追问 （字段配置范围 1000-100000） ms
        max_ask_times: number; // 最大问的次数
        // 追问文案： 暂时界面上不配
        ask_words?: {
            ask_type: string; // 固定两个值
            words: string[];
        };
    };
    gap_words: {
        //语气承接
        enabled: boolean;
        max_gap_time: number;
    };
    interrupt: {
        // 打断开关
        farewell_interrupt: boolean;
        open_words_interrupt: boolean;
        other_interrupt: boolean;
    };
    conversation_max_minutes: number; //超时挂断
};
