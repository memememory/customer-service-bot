import type { I18nLocaleText } from '@/i18n/language';

export type TypeWithI18N<T = string> = {
    en_US: T;
    zh_CN: T;
    [key: string]: T;
};

export type UserStatus = 'pending' | 'active' | 'banned' | 'closed';

export type UserInfo = {
    id: string;
    name: string;
    email: string;
    is_super_admin: Boolean;
    avatar?: string;
    status?: UserStatus;
    permissions: Record<string, string[]>;
    group_infos: any;
    team_infos: any;
    timezone?: string;
    interface_language?: string;
};

export interface UserInfoResponse {
    user_info: UserInfo;
}

export type PermitType = 'view' | 'edit';

export type Member = Pick<UserInfo, 'id' | 'name' | 'email' | 'avatar' | 'status'> & {
    role?: 'owner' | 'admin' | 'editor' | 'normal' | 'operator';
    permitType?: PermitType;
    permission?: any;
};

export type SelectedMember = {
    id: string;
    permitType: PermitType;
};

export interface CommonDataRes {
    success?: boolean;
    deleted?: boolean;
    error_msg?: string;
}

export type CommonListResponse<T = object> = {
    total: number;
    list: T[];
    result?: T;
};

export enum CommonStatusEnum {
    Enabled = 0,
    Disabled = 1,
}

export type Tag = {
    id: string;
    name: string;
    type: string;
    binding_count: number;
};

export type CodeBasedExtensionForm = {
    type: string;
    label: I18nLocaleText;
    variable: string;
    required: boolean;
    options: { label: I18nLocaleText; value: string }[];
    default: string;
    placeholder: string;
    max_length?: number;
};

export type CodeBasedExtensionItem = {
    name: string;
    label: any;
    form_schema: CodeBasedExtensionForm[];
};
