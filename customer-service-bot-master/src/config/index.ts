import { AgentStrategy } from '@/types/app';
import { PromptRole } from '@/types/debug';

export let apiPrefix = '';
export let publicApiPrefix = '';

// NEXT_PUBLIC_API_PREFIX=/console/api NEXT_PUBLIC_PUBLIC_API_PREFIX=/api npm run start
if (process.env.NEXT_PUBLIC_API_PREFIX && process.env.NEXT_PUBLIC_PUBLIC_API_PREFIX) {
    apiPrefix = process.env.NEXT_PUBLIC_API_PREFIX;
    publicApiPrefix = process.env.NEXT_PUBLIC_PUBLIC_API_PREFIX;
} else if (globalThis.document?.body?.getAttribute('data-api-prefix') && globalThis.document?.body?.getAttribute('data-pubic-api-prefix')) {
    // Not build can not get env from process.env.NEXT_PUBLIC_ in browser https://nextjs.org/docs/basic-features/environment-variables#exposing-environment-variables-to-the-browser
    apiPrefix = globalThis.document.body.getAttribute('data-api-prefix') as string;
    publicApiPrefix = globalThis.document.body.getAttribute('data-pubic-api-prefix') as string;
} else {
    // 使用相对路径作为默认值，避免硬编码特定域名
    // 实际部署时应通过环境变量 NEXT_PUBLIC_API_PREFIX 和 NEXT_PUBLIC_PUBLIC_API_PREFIX 配置
    apiPrefix = '/api';
    publicApiPrefix = '/api';
}

export const API_PREFIX: string = apiPrefix;
export const PUBLIC_API_PREFIX: string = publicApiPrefix;

export const LOCALE_COOKIE_NAME = 'locale';
export const LOCALE_LANGUAGE_KEY = 'i18nextLng';

export const DEFAULT_VALUE_MAX_LEN = 48;

export const zhRegex = /^[\u4E00-\u9FA5]$/m;

export const MAX_VAR_KEY_LENGTH = 30;

export const VAR_ITEM_TEMPLATE = {
    key: '',
    name: '',
    type: 'string',
    max_length: DEFAULT_VALUE_MAX_LEN,
    required: true,
};

export const DEFAULT_AGENT_SETTING = {
    enabled: false,
    max_iteration: 5,
    strategy: AgentStrategy.FunctionCall,
    tools: [],
};

export const DEFAULT_CHAT_PROMPT_CONFIG = {
    prompt: [
        {
            role: PromptRole.system,
            text: '',
        },
    ],
};

export const DEFAULT_COMPLETION_PROMPT_CONFIG = {
    prompt: {
        text: '',
    },
    conversation_histories_role: {
        user_prefix: '',
        assistant_prefix: '',
    },
};

export const DATASET_DEFAULT = {
    top_k: 3,
    score_threshold: 0.3,
};

export const RESPONSE_MODE_DEFAULT = {
    qa_config: {
        enabled: false,
        upper_threshold: 0.9,
        lower_threshold: 0.1,
    },
};

export const VAR_REGEX = /\{\{(#[a-zA-Z0-9_-]{1,50}(\.[a-zA-Z_][a-zA-Z0-9_]{0,29}){1,10}#)\}\}/gi;
