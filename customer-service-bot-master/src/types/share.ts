import type { Locale } from '@/i18n';
import type { AppIconType, AppMode } from '@/types/app';

export type ResponseHolder = {};

export type ConversationItem = {
    conversation_id: string;
    name: string;
    inputs: Record<string, any> | null;
    introduction: string;
};

export type SiteInfo = {
    title: string;
    chat_color_theme?: string;
    chat_color_theme_inverted?: boolean;
    icon_type?: AppIconType | null;
    icon?: string;
    icon_background?: string | null;
    icon_url?: string | null;
    description?: string;
    default_language?: Locale;
    prompt_public?: boolean;
    copyright?: string;
    privacy_policy?: string;
    custom_disclaimer?: string;
    show_workflow_steps?: boolean;
    use_icon_as_answer_icon?: boolean;
};

export type AppMeta = {
    tool_icons: Record<string, string>;
};

export type AppData = {
    bot_id: string;
    can_replace_logo?: boolean;
    custom_config?: Record<string, any>;
    enable_site?: boolean;
    end_user_id?: string;
    site: SiteInfo;
};

export type AppConversationData = {
    data: ConversationItem[];
    has_more: boolean;
    limit: number;
};

export type AppBasicInfo = {
    id: string;
    mode: AppMode;
    icon_type: AppIconType | null;
    icon: string;
    icon_background: string;
    icon_url: string;
    name: string;
    description: string;
    use_icon_as_answer_icon: boolean;
};

export type AppCategory = 'Writing' | 'Translate' | 'HR' | 'Programming' | 'Assistant';

export type App = {
    app: AppBasicInfo;
    app_id: string;
    description: string;
    copyright: string;
    privacy_policy: string | null;
    custom_disclaimer: string | null;
    category: AppCategory;
    position: number;
    is_listed: boolean;
    install_count: number;
    installed: boolean;
    editable: boolean;
    is_agent: boolean;
};

export type InstalledApp = {
    app: AppBasicInfo;
    id: string;
    uninstallable: boolean;
    is_pinned: boolean;
};

export type VerifyInfoRes = {
    verify_info: {
        pass: boolean;
        need_login: boolean;
        msg: string;
        public_jwt: string;
    };
};

export type SuggestedQuestionsRes = {
    questions: string[];
};
