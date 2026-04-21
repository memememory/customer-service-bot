import { POST, GET, DELETE, PATCH } from '@/common/request';
import type { CommonDataRes, CommonListResponse } from '@/types/common';
import type { ModelProvider, ProviderModelOption, ModelItem, ModelParameterRule } from '@/types/model';

export const fetchProviderList = (groupId?: string) => GET<ModelProvider[]>('/provider/list', { group_id: groupId || 'system_group_id' });
export const fetchModelListByType = (modelType: string, groupId?: string) =>
    GET<ProviderModelOption[]>('/provider_model/model_types', { model_type: modelType, group_id: groupId || 'system_group_id' });
export const fetchModelParameterRules = (id: string) => GET<ModelParameterRule[]>('/provider_model/params', { id });
export const fetchDefaultModel = (modelType: string, groupId?: string) =>
    GET<ModelItem>('/provider_model/default_model', { model_type: modelType, group_id: groupId || 'system_group_id' }, { silent: true });
