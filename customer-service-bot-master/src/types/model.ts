import { TypeWithI18N } from './common';
import { ModelModeType } from '@/types/app';
import type { PromptMode, ChatPromptConfig, CompletionPromptConfig, DatasetConfigs } from '@/types/debug';
export type FormValue = Record<string, any>;

export enum ModelTypeEnum {
    textGeneration = 'llm',
    textEmbedding = 'text_embedding',
    rerank = 'rerank',
    speech2text = 'speech2text',
    moderation = 'moderation',
    tts = 'tts',
    ars = 'asr',
}

export enum ConfigurationMethodEnum {
    predefinedModel = 'predefined-model',
    customizableModel = 'customizable-model',
    fetchFromRemote = 'fetch-from-remote',
}

export enum ModelStatusEnum {
    active = 'active',
    inactive = 'inactive',
    noConfigure = 'no-configure',
    quotaExceeded = 'quota-exceeded',
    noPermission = 'no-permission',
    disabled = 'disabled',
}

export enum ModelFeatureEnum {
    toolCall = 'tool-call',
    multiToolCall = 'multi-tool-call',
    agentThought = 'agent-thought',
    vision = 'vision',
}

export enum ModelFeatureTextEnum {
    toolCall = 'Tool Call',
    multiToolCall = 'Multi Tool Call',
    agentThought = 'Agent Thought',
    vision = 'Vision',
}

export type ModelItem = {
    // provider: string;
    provider_name: string;
    id: string;
    model: string;
    labels: TypeWithI18N;
    model_type?: ModelTypeEnum;
    mode?: ModelModeType;
    status: ModelStatusEnum;
    features?: ModelFeatureEnum[];
    fetch_from: ConfigurationMethodEnum;
    model_properties: Record<string, string | number>;
    load_balancing_enabled: boolean;
    deprecated?: boolean;
    is_default?: boolean;
};

export type ModelListOption = {
    provider: string;
    icon_large?: TypeWithI18N;
    icon_small?: TypeWithI18N;
    // label: TypeWithI18N;
    label: string;
    model: string;
    // models: ModelItem[]
    status: ModelStatusEnum;
};

export type ModelProvider = {
    name: string;
    labels: TypeWithI18N;
    description: TypeWithI18N;
    supported_model_types: ModelTypeEnum[];
    icon_small?: TypeWithI18N;
    icon_large?: TypeWithI18N;
    background?: string;
    help?: {
        title: TypeWithI18N;
        url: TypeWithI18N;
    };
    // configurate_methods: ConfigurationMethodEnum[]
    // provider_credential_schema: {
    //     credential_form_schemas: CredentialFormSchema[]
    // }
    // model_credential_schema: {
    //     model: {
    //         label: TypeWithI18N
    //         placeholder: TypeWithI18N
    //     }
    //     credential_form_schemas: CredentialFormSchema[]
    // }
    // preferred_provider_type: PreferredProviderTypeEnum
    // custom_configuration: {
    //     status: CustomConfigurationStatusEnum
    // }
    // system_configuration: {
    //     enabled: boolean
    //     current_quota_type: CurrentSystemQuotaTypeEnum
    //     quota_configurations: QuotaConfiguration[]
    // }
};

export type ProviderModelOption = {
    provider_id: string;
    provider_name: string;
    labels: TypeWithI18N;
    models: ModelItem[];
    status: ModelStatusEnum;
    icon_large?: TypeWithI18N;
    icon_small?: TypeWithI18N;
};

export type DefaultModel = {
    provider: string;
    model: string;
    modelId: string;
};

export type ModelProps = DefaultModel;

export type ModelParameterRule = {
    default?: number | string | boolean | string[];
    help?: TypeWithI18N;
    labels: TypeWithI18N;
    min?: number;
    max?: number;
    name: string;
    precision?: number;
    required: false;
    type: string;
    use_template?: string;
    options?: string[];
    tagPlaceholder?: TypeWithI18N;
};

export const DEFAULT_EMBEDDING_MODEL: ModelProps = {
    provider: 'baai',
    model: 'BGE-Embedding-CN',
    modelId: 'BGE-Embedding-CN',
};

export const MODEL_STATUS_TEXT: { [k: string]: TypeWithI18N } = {
    'no-configure': {
        en_US: 'No Configure',
        zh_CN: '未配置凭据',
    },
    'quota-exceeded': {
        en_US: 'Quota Exceeded',
        zh_CN: '额度不足',
    },
    'no-permission': {
        en_US: 'No Permission',
        zh_CN: '无使用权限',
    },
    inactive: {
        en_US: 'No Permission',
        zh_CN: '已禁用',
    },
};
