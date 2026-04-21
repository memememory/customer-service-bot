'use client';

import React, { type ReactNode, useEffect } from 'react';
import { createContext, useContext, useContextSelector } from 'use-context-selector';
import useRequest from '@/hooks/useRequest';
import { ModelModeType } from '@/types/app';
import { ModelItem, ProviderModelOption, ModelTypeEnum, ModelStatusEnum, ModelProvider, ConfigurationMethodEnum } from '@/types/model';
import type { RETRIEVE_METHOD } from '@/types/app';
import { fetchProviderList, fetchModelListByType } from '@/services/model';
import { useAppContext } from '@/context/AppContext';

// 暂时写死，后期从后台获取
const MODEL_PROVIDERS: ModelProvider[] = [
    {
        name: 'openai_api_compatible',
        labels: {
            zh_CN: 'OpenAI-API-compatible',
            en_US: 'OpenAI-API-compatible',
        },
        description: {
            zh_CN: '\u517c\u5bb9 OpenAI API \u7684\u6a21\u578b\u4f9b\u5e94\u5546\uff0c\u4f8b\u5982 LM Studio \u3002',
            en_US: "Model providers compatible with OpenAI's API standard, such as LM Studio.",
        },
        // icon_small: null,
        // icon_large: null,
        // background: null,
        // help: null,
        supported_model_types: [ModelTypeEnum.textGeneration, ModelTypeEnum.textEmbedding, ModelTypeEnum.speech2text],
        // supported_model_types: ['llm', 'text-embedding', 'speech2text'],
        // configurate_methods: ['customizable-model'],
        // provider_credential_schema: null,
        // model_credential_schema: {
        //     model: {
        //         label: {
        //             zh_Hans: '\u6a21\u578b\u540d\u79f0',
        //             en_US: 'Model Name',
        //         },
        //         placeholder: {
        //             zh_Hans: '\u8f93\u5165\u6a21\u578b\u5168\u79f0',
        //             en_US: 'Enter full model name',
        //         },
        //     },
        //     credential_form_schemas: [
        //         {
        //             variable: 'api_key',
        //             label: {
        //                 zh_Hans: 'API Key',
        //                 en_US: 'API Key',
        //             },
        //             type: 'secret-input',
        //             required: false,
        //             default: null,
        //             options: null,
        //             placeholder: {
        //                 zh_Hans: '\u5728\u6b64\u8f93\u5165\u60a8\u7684 API Key',
        //                 en_US: 'Enter your API Key',
        //             },
        //             max_length: 0,
        //             show_on: [],
        //         },
        //         {
        //             variable: 'endpoint_url',
        //             label: {
        //                 zh_Hans: 'API endpoint URL',
        //                 en_US: 'API endpoint URL',
        //             },
        //             type: 'text-input',
        //             required: true,
        //             default: null,
        //             options: null,
        //             placeholder: {
        //                 zh_Hans: 'Base URL, e.g. https://api.openai.com/v1',
        //                 en_US: 'Base URL, e.g. https://api.openai.com/v1',
        //             },
        //             max_length: 0,
        //             show_on: [],
        //         },
        //         {
        //             variable: 'mode',
        //             label: {
        //                 zh_Hans: 'Completion mode',
        //                 en_US: 'Completion mode',
        //             },
        //             type: 'select',
        //             required: false,
        //             default: 'chat',
        //             options: [
        //                 {
        //                     label: {
        //                         zh_Hans: '\u8865\u5168',
        //                         en_US: 'Completion',
        //                     },
        //                     value: 'completion',
        //                     show_on: [],
        //                 },
        //                 {
        //                     label: {
        //                         zh_Hans: '\u5bf9\u8bdd',
        //                         en_US: 'Chat',
        //                     },
        //                     value: 'chat',
        //                     show_on: [],
        //                 },
        //             ],
        //             placeholder: {
        //                 zh_Hans: '\u9009\u62e9\u5bf9\u8bdd\u7c7b\u578b',
        //                 en_US: 'Select completion mode',
        //             },
        //             max_length: 0,
        //             show_on: [
        //                 {
        //                     variable: '__model_type',
        //                     value: 'llm',
        //                 },
        //             ],
        //         },
        //         {
        //             variable: 'context_size',
        //             label: {
        //                 zh_Hans: '\u6a21\u578b\u4e0a\u4e0b\u6587\u957f\u5ea6',
        //                 en_US: 'Model context size',
        //             },
        //             type: 'text-input',
        //             required: true,
        //             default: '4096',
        //             options: null,
        //             placeholder: {
        //                 zh_Hans: '\u5728\u6b64\u8f93\u5165\u60a8\u7684\u6a21\u578b\u4e0a\u4e0b\u6587\u957f\u5ea6',
        //                 en_US: 'Enter your Model context size',
        //             },
        //             max_length: 0,
        //             show_on: [
        //                 {
        //                     variable: '__model_type',
        //                     value: 'llm',
        //                 },
        //             ],
        //         },
        //         {
        //             variable: 'context_size',
        //             label: {
        //                 zh_Hans: '\u6a21\u578b\u4e0a\u4e0b\u6587\u957f\u5ea6',
        //                 en_US: 'Model context size',
        //             },
        //             type: 'text-input',
        //             required: true,
        //             default: '4096',
        //             options: null,
        //             placeholder: {
        //                 zh_Hans: '\u5728\u6b64\u8f93\u5165\u60a8\u7684\u6a21\u578b\u4e0a\u4e0b\u6587\u957f\u5ea6',
        //                 en_US: 'Enter your Model context size',
        //             },
        //             max_length: 0,
        //             show_on: [
        //                 {
        //                     variable: '__model_type',
        //                     value: 'text-embedding',
        //                 },
        //             ],
        //         },
        //         {
        //             variable: 'max_tokens_to_sample',
        //             label: {
        //                 zh_Hans: '\u6700\u5927 token \u4e0a\u9650',
        //                 en_US: 'Upper bound for max tokens',
        //             },
        //             type: 'text-input',
        //             required: true,
        //             default: '4096',
        //             options: null,
        //             placeholder: null,
        //             max_length: 0,
        //             show_on: [
        //                 {
        //                     variable: '__model_type',
        //                     value: 'llm',
        //                 },
        //             ],
        //         },
        //         {
        //             variable: 'function_calling_type',
        //             label: {
        //                 zh_Hans: 'Function calling',
        //                 en_US: 'Function calling',
        //             },
        //             type: 'select',
        //             required: false,
        //             default: 'no_call',
        //             options: [
        //                 {
        //                     label: {
        //                         zh_Hans: 'Function Call',
        //                         en_US: 'Function Call',
        //                     },
        //                     value: 'function_call',
        //                     show_on: [],
        //                 },
        //                 {
        //                     label: {
        //                         zh_Hans: 'Tool Call',
        //                         en_US: 'Tool Call',
        //                     },
        //                     value: 'tool_call',
        //                     show_on: [],
        //                 },
        //                 {
        //                     label: {
        //                         zh_Hans: '\u4e0d\u652f\u6301',
        //                         en_US: 'Not Support',
        //                     },
        //                     value: 'no_call',
        //                     show_on: [],
        //                 },
        //             ],
        //             placeholder: null,
        //             max_length: 0,
        //             show_on: [
        //                 {
        //                     variable: '__model_type',
        //                     value: 'llm',
        //                 },
        //             ],
        //         },
        //         {
        //             variable: 'stream_function_calling',
        //             label: {
        //                 zh_Hans: 'Stream function calling',
        //                 en_US: 'Stream function calling',
        //             },
        //             type: 'select',
        //             required: false,
        //             default: 'not_supported',
        //             options: [
        //                 {
        //                     label: {
        //                         zh_Hans: '\u652f\u6301',
        //                         en_US: 'Support',
        //                     },
        //                     value: 'supported',
        //                     show_on: [],
        //                 },
        //                 {
        //                     label: {
        //                         zh_Hans: '\u4e0d\u652f\u6301',
        //                         en_US: 'Not Support',
        //                     },
        //                     value: 'not_supported',
        //                     show_on: [],
        //                 },
        //             ],
        //             placeholder: null,
        //             max_length: 0,
        //             show_on: [
        //                 {
        //                     variable: '__model_type',
        //                     value: 'llm',
        //                 },
        //             ],
        //         },
        //         {
        //             variable: 'vision_support',
        //             label: {
        //                 zh_Hans: 'Vision \u652f\u6301',
        //                 en_US: 'Vision Support',
        //             },
        //             type: 'select',
        //             required: false,
        //             default: 'no_support',
        //             options: [
        //                 {
        //                     label: {
        //                         zh_Hans: '\u652f\u6301',
        //                         en_US: 'Support',
        //                     },
        //                     value: 'support',
        //                     show_on: [],
        //                 },
        //                 {
        //                     label: {
        //                         zh_Hans: '\u4e0d\u652f\u6301',
        //                         en_US: 'Not Support',
        //                     },
        //                     value: 'no_support',
        //                     show_on: [],
        //                 },
        //             ],
        //             placeholder: null,
        //             max_length: 0,
        //             show_on: [
        //                 {
        //                     variable: '__model_type',
        //                     value: 'llm',
        //                 },
        //             ],
        //         },
        //         {
        //             variable: 'stream_mode_delimiter',
        //             label: {
        //                 zh_Hans: '\u6d41\u6a21\u5f0f\u8fd4\u56de\u7ed3\u679c\u7684\u5206\u9694\u7b26',
        //                 en_US: 'Delimiter for streaming results',
        //             },
        //             type: 'text-input',
        //             required: true,
        //             default: '\\n\\n',
        //             options: null,
        //             placeholder: null,
        //             max_length: 0,
        //             show_on: [
        //                 {
        //                     variable: '__model_type',
        //                     value: 'llm',
        //                 },
        //             ],
        //         },
        //     ],
        // },
        // preferred_provider_type: 'custom',
        // custom_configuration: {
        //     status: 'active',
        // },
        // system_configuration: {
        //     enabled: false,
        //     current_quota_type: null,
        //     quota_configurations: [],
        // },
    },
    {
        name: 'baai',
        labels: {
            zh_CN: '百川',
            en_US: 'Baai',
        },
        description: {
            zh_CN: '百川的模型',
            en_US: 'Baai models',
        },
        supported_model_types: [ModelTypeEnum.textGeneration, ModelTypeEnum.textEmbedding, ModelTypeEnum.speech2text],
    },
];

// TODO 暂时写死，后续从后端获取
const MODEL_OPTIONS = [
    {
        name: 'openai_api_compatible',
        labels: {
            zh_CN: 'OpenAI-API-compatible',
            en_US: 'OpenAI-API-compatible',
        },
        icon_small: null,
        icon_large: null,
        status: ModelStatusEnum.active,
        models: [
            {
                model: 'meta-llama3.1-70b',
                label: {
                    zh_CN: 'meta-llama3.1-70b',
                    en_US: 'meta-llama3.1-70b',
                },
                model_type: ModelTypeEnum.textGeneration,
                features: [],
                fetch_from: ConfigurationMethodEnum.customizableModel,
                model_properties: {
                    context_size: 16000,
                    mode: ModelModeType.Chat,
                },
                deprecated: false,
                status: ModelStatusEnum.active,
                load_balancing_enabled: false,
            },
            {
                model: 'codegeex4-all-9b',
                label: {
                    zh_CN: 'codegeex4-all-9b',
                    en_US: 'codegeex4-all-9b',
                },
                model_type: ModelTypeEnum.textGeneration,
                features: [],
                fetch_from: ConfigurationMethodEnum.customizableModel,
                model_properties: {
                    context_size: 4096,
                    mode: ModelModeType.Chat,
                },
                deprecated: false,
                status: ModelStatusEnum.active,
                load_balancing_enabled: false,
            },
            {
                model: 'glm-4-9b',
                label: {
                    zh_CN: 'glm-4-9b',
                    en_US: 'glm-4-9b',
                },
                model_type: ModelTypeEnum.textGeneration,
                features: [],
                fetch_from: ConfigurationMethodEnum.customizableModel,
                model_properties: {
                    context_size: 16000,
                    mode: ModelModeType.Chat,
                },
                deprecated: false,
                status: ModelStatusEnum.active,
                load_balancing_enabled: false,
            },
            // 注释掉硬编码的 Qwen 模型配置，避免保存时被错误使用
            // {
            //     model: 'Qwen2-72B-Instruct-GPTQ-Int4',
            //     label: {
            //         zh_CN: 'Qwen2-72B-Instruct-GPTQ-Int4',
            //         en_US: 'Qwen2-72B-Instruct-GPTQ-Int4',
            //     },
            //     model_type: ModelTypeEnum.textGeneration,
            //     features: [],
            //     fetch_from: ConfigurationMethodEnum.customizableModel,
            //     model_properties: {
            //         context_size: 16000,
            //         mode: ModelModeType.Chat,
            //     },
            //     deprecated: false,
            //     status: ModelStatusEnum.active,
            //     load_balancing_enabled: false,
            // },
        ],
    },
];

type ProviderContextState = {
    modelProviders: ModelProvider[];
    textGenerationModelList: ProviderModelOption[];
    // textGenerationModelList: ModelItem[];
    supportRetrievalMethods: RETRIEVE_METHOD[];
    isAPIKeySet: boolean;
    // plan: {
    //   type: Plan
    //   usage: UsagePlanInfo
    //   total: UsagePlanInfo
    // }
    isFetchedPlan: boolean;
    enableBilling: boolean;
    onPlanInfoChanged: () => void;
    enableReplaceWebAppLogo: boolean;
    modelLoadBalancingEnabled: boolean;
    datasetOperatorEnabled: boolean;
};

const ProviderContext = createContext<ProviderContextState>({
    modelProviders: [],
    textGenerationModelList: [],
    supportRetrievalMethods: [],
    isAPIKeySet: true,
    isFetchedPlan: false,
    enableBilling: false,
    onPlanInfoChanged: () => {},
    enableReplaceWebAppLogo: false,
    modelLoadBalancingEnabled: false,
    datasetOperatorEnabled: false,
});

type ProviderContextProviderProps = {
    children: ReactNode;
};

export const ProviderContextProvider = ({ children }: ProviderContextProviderProps) => {
    const getGroupId = () => {
        // 判断sessionId是否有
        if (localStorage.getItem('group_id')) {
            return localStorage.getItem('group_id');
        } else {
            return 'system_group_id';
        }
    };
    const { data: modelProviders = [] } = useRequest(fetchProviderList, { manual: false, silent: true, defaultParams: [getGroupId()] });
    const { data: textGenerationModelList = [] } = useRequest(() => fetchModelListByType(ModelTypeEnum.textGeneration, getGroupId()), {
        manual: false,
        silent: true,
    });

    return (
        <ProviderContext.Provider
            value={{
                modelProviders,
                textGenerationModelList,
                supportRetrievalMethods: [],
                isAPIKeySet: true,
                isFetchedPlan: false,
                enableBilling: false,
                onPlanInfoChanged: () => {},
                enableReplaceWebAppLogo: false,
                modelLoadBalancingEnabled: false,
                datasetOperatorEnabled: false,
            }}
        >
            {children}
        </ProviderContext.Provider>
    );
};

export const useProviderContext = () => useContext(ProviderContext);

export default ProviderContext;
