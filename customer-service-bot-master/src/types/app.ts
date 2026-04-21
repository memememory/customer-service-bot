import { ModelConfigResponse } from '@/types/debug';
import { CollectionType } from '@/types/tools';
import type { LanguagesSupported } from '@/i18n/language';

export enum AppType {
    Chat = 'chat',
    Completion = 'completion',
}

export enum ModelModeType {
    Chat = 'chat', // 多轮
    Completion = 'completion', // 单轮
    Unset = '',
}

export const AppModesEnum = {
    AdvancedChat: 'advanced-chat',
    AgentChat: 'agent-chat',
    Chat: 'chat',
    Voice: 'voice',
    Completion: 'completion',
    Workflow: 'workflow',
} as const;

export type AppModeType = (typeof AppModesEnum)[keyof typeof AppModesEnum];

export const APP_MODELS_LIST = Object.values(AppModesEnum) as string[];
export type AppMode = (typeof APP_MODELS_LIST)[number];

export enum RETRIEVE_METHOD {
    SEMANTIC = 'semantic_search',
    FULL_TEXT = 'full_text_search',
    HYBRID = 'hybrid_search',
    INVERTED_INDEX = 'invertedIndex',
    KEYWORD = 'keyword_search',
}

export enum RetrievalSourcesEnum {
    CHUNK = 'chunk',
    FULL_TEXT = 'full_text',
    QUESTION = 'question',
    ANSWER = 'answer',
    SIMILAR_QUESTIONS = 'sim_q',
}

export enum RETRIEVE_TYPE {
    oneWay = 'single',
    multiWay = 'multiple',
}

export enum RerankingModeEnum {
    RerankingModel = 'reranking_model',
    WeightedScore = 'weighted_score',
}

export enum WeightedScoreEnum {
    SemanticFirst = 'semantic_first',
    KeywordFirst = 'keyword_first',
    Customized = 'customized',
}

export type ConfigSwitch = {
    id: string;
    enabled: boolean;
};

export type RetrievalConfig = {
    search_method: RETRIEVE_METHOD;
    reranking_enable: boolean;
    reranking_model: {
        reranking_provider_name?: string;
        reranking_model_name?: string;
        reranking_model_id?: string;
    };
    top_k: number;
    score_threshold_enabled: boolean;
    score_threshold: number;
    retrieval_sources: ConfigSwitch[];
    reranking_mode?: RerankingModeEnum;
    weights?: {
        weight_type: WeightedScoreEnum;
        vector_setting: {
            vector_weight: number;
            embedding_provider_name: string;
            embedding_model_name: string;
        };
        keyword_setting: {
            keyword_weight: number;
        };
    };
};

export const defaultRetrievalSources = [
    {
        id: RetrievalSourcesEnum.CHUNK,
        enabled: true,
    },
    {
        id: RetrievalSourcesEnum.FULL_TEXT,
        enabled: false,
    },
    {
        id: RetrievalSourcesEnum.QUESTION,
        enabled: false,
    },
    {
        id: RetrievalSourcesEnum.ANSWER,
        enabled: false,
    },
    {
        id: RetrievalSourcesEnum.SIMILAR_QUESTIONS,
        enabled: false,
    },
];

export type TextTypeFormItem = {
    default: string;
    label: string;
    variable: string;
    required: boolean;
    max_length: number;
};

export type SelectTypeFormItem = {
    default: string;
    label: string;
    variable: string;
    required: boolean;
    options: string[];
};

export type ParagraphTypeFormItem = {
    default: string;
    label: string;
    variable: string;
    required: boolean;
};
/**
 * User Input Form Item
 */
export type UserInputFormItem =
    | {
          'text-input': TextTypeFormItem;
      }
    | {
          select: SelectTypeFormItem;
      }
    | {
          paragraph: TextTypeFormItem;
      };

export type AgentTool = {
    provider_id: string;
    provider_type: CollectionType;
    provider_name: string;
    tool_name: string;
    tool_label: string;
    tool_parameters: Record<string, any>;
    enabled: boolean;
    isDeleted?: boolean;
    notAuthor?: boolean;
};

export type ToolItem =
    | {
          dataset: {
              enabled: boolean;
              id: string;
          };
      }
    | {
          'sensitive-word-avoidance': {
              enabled: boolean;
              words: string[];
              canned_response: string;
          };
      }
    | AgentTool;

export enum AgentStrategy {
    FunctionCall = 'function_call',
    React = 'react',
}

export type Language = (typeof LanguagesSupported)[number];

/**
 * Web Application Configuration
 */
export type SiteConfig = {
    /** Application URL Identifier: `http://dify.app/{access_token}` */
    access_token: string;
    /** Public Title */
    title: string;
    /** Application Description will be shown in the Client  */
    description: string;
    /** Define the color in hex for different elements of the chatbot, such as:
     * The header, the button , etc.
     */
    chat_color_theme: string;
    /** Invert the color of the theme set in chat_color_theme */
    chat_color_theme_inverted: boolean;
    /** Author */
    author: string;
    /** User Support Email Address */
    support_email: string;
    /**
     * Default Language, e.g. zh-Hans, en-US
     * Use standard RFC 4646, see https://www.ruanyifeng.com/blog/2008/02/codes_for_language_names.html
     */
    default_language: Language;
    /**  Custom Domain */
    customize_domain: string;
    /** Theme */
    theme: string;
    /** Custom Token strategy Whether Terminal Users can choose their OpenAI Key */
    customize_token_strategy: 'must' | 'allow' | 'not_allow';
    /** Is Prompt Public */
    prompt_public: boolean;
    /** Web API and APP Base Domain Name */
    app_base_url: string;
    /** Copyright */
    copyright: string;
    /** Privacy Policy */
    privacy_policy: string;
    /** Custom Disclaimer */
    custom_disclaimer: string;

    icon_type: AppIconType | null;
    icon: string;
    icon_background: string | null;
    icon_url: string | null;

    show_workflow_steps: boolean;
    use_icon_as_answer_icon: boolean;
};

export type AppIconType = 'image' | 'emoji';

export type AppInfo = {
    /** App ID */
    id: string;
    /** Name */
    name: string;
    /** Description */
    description: string;
    /** Access Token */
    access_token: string;
    /** Group ID */
    group_id: string;
    team_id: string;
    /**
     * Icon Type
     * @default 'emoji'
     */
    icon_type: AppIconType | null;
    /** Icon, stores file ID if icon_type is 'image' */
    icon: string;
    /** Icon Background, only available when icon_type is null or 'emoji' */
    icon_background: string | null;
    /** Icon URL, only available when icon_type is 'image' */
    icon_url: string | null;
    /** Whether to use app icon as answer icon */
    use_icon_as_answer_icon: boolean;

    /** Mode */
    mode: AppMode;
    /** Enable web app */
    enable_site: boolean;
    /** Enable web API */
    enable_api: boolean;
    /** API requests per minute, default is 60 */
    api_rpm: number;
    /** API requests per hour, default is 3600 */
    api_rph: number;
    /** Whether it's a demo app */
    is_demo: boolean;
    /** Model configuration */
    model_config: ModelConfigResponse;
    app_model_config: ModelConfigResponse;
    bot_model_config_id: string;
    /** utc time */
    created_time: string;
    updated_by: string;
    updated_time: string;
    /** Web Application Configuration */
    site: SiteConfig;
    /** api site url */
    api_base_url: string;
    status: string;
    // tags: Tag[];
    permission: string;
};

export type AppInfoResponse = AppInfo;

export type AppSSO = {
    enable_sso: boolean;
};

export enum TransferMethod {
    all = 'all',
    local_file = 'local_file',
    remote_url = 'remote_url',
}

export enum TtsAutoPlay {
    Enabled = 'enabled',
    Disabled = 'disabled',
}

export type VisionFile = {
    id?: string;
    type: string;
    transfer_method: TransferMethod;
    url: string;
    upload_file_id: string;
    belongs_to?: string;
};

export type AppKeyResponse = {
    api_key: string;
    created_time: string;
    updated_time: string;
};
