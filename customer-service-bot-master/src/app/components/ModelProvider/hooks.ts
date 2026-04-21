import useRequest from '@/hooks/useRequest';
import { fetchModelListByType, fetchDefaultModel } from '@/services/model';
import { useProviderContext } from '@/context/ProviderContext';
import { ProviderModelOption, ModelItem, DefaultModel, ModelTypeEnum, ModelStatusEnum, ConfigurationMethodEnum } from '@/types/model';

export const useModelList = (type: ModelTypeEnum) => {
    const groupId = localStorage.getItem('group_id');
    const { data, mutate, loading } = useRequest(() => fetchModelListByType(type, groupId), { manual: false, silent: true });
    return {
        data: data || [],
        mutate,
        loading,
    };
};

export const useDefaultModel = (type: ModelTypeEnum) => {
    const groupId = localStorage.getItem('group_id');
    const { data, mutate, loading } = useRequest(() => fetchDefaultModel(type, groupId), { manual: false, silent: true });
    // const defaultModel = {
    //     provider: 'baai',
    //     model: 'BGE-Embedding-CN',
    //     modelId: 'BGE-Embedding-CN',
    // };
    return {
        data,
        mutate,
        loading,
    };
};

export const useModelListAndDefaultModel = (type: ModelTypeEnum) => {
    const { data: modelList } = useModelList(type);
    const { data: defaultModel } = useDefaultModel(type);

    return {
        modelList,
        defaultModel,
    };
};

export const useCurrentProviderAndModel = (modelList: ProviderModelOption[], defaultModel?: DefaultModel) => {
    const currentProvider = modelList.find((provider) => provider.provider_name === defaultModel?.provider);
    const currentModel = currentProvider?.models.find((model) => model.model === defaultModel?.model);

    return {
        currentProvider,
        currentModel,
    };
};

export const useModelListAndDefaultModelAndCurrentProviderAndModel = (type: ModelTypeEnum) => {
    const { modelList, defaultModel } = useModelListAndDefaultModel(type);
    const { currentProvider, currentModel } = useCurrentProviderAndModel(modelList, {
        provider: defaultModel?.provider_name || '',
        model: defaultModel?.model || '',
        modelId: defaultModel?.id || '',
    });

    return {
        modelList,
        defaultModel,
        currentProvider,
        currentModel,
    };
};

export const useTextGenerationCurrentProviderAndModelAndModelList = (defaultModel?: DefaultModel) => {
    // const { textGenerationModelList } = useProviderContext();
    const { modelList } = useModelListAndDefaultModel(ModelTypeEnum.textGeneration);
    const textGenerationModelList = modelList;
    const activeTextGenerationModelList = textGenerationModelList?.filter((model) => model.status === ModelStatusEnum.active);
    const { currentProvider, currentModel } = useCurrentProviderAndModel(textGenerationModelList, defaultModel);

    return {
        currentProvider,
        currentModel,
        textGenerationModelList,
        activeTextGenerationModelList,
    };
};
