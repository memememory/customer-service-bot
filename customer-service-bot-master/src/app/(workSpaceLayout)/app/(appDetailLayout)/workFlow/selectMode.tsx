'use client';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Tag, Form, Input, Table, TableColumnProps, Button, Message } from '@arco-design/web-react';
const FormItem = Form.Item;
const TextArea = Input.TextArea;
import ModelSelector from '@/app/components/ModelProvider/ModelSelector';
import ParameterItem from '@/app/components/ModelProvider/ModelParameterPanel/ParameterItem';
import { ModelProps } from '@/types/model';
import { formatModelType } from '@/app/components/ModelProvider/utils';
import { providerModelList, defaultModel, setDefaultModel } from '@/services/user';
import { fetchModelParameterRules } from '@/services/model';
import { useProviderContext } from '@/context/ProviderContext';
import { useLanguage } from '@/context/i18n';

type AppEditModalProps = {
    modelConfig: any;
    defaultModelData: any;
    onModelChange: (provider, name, model_id, params) => void;
    onCompletionParamsChange: (any) => void;
};

const SelectMode = ({ modelConfig, defaultModelData, onModelChange, onCompletionParamsChange }: AppEditModalProps) => {
    const { t } = useTranslation();
    const language = useLanguage();
    const { textGenerationModelList } = useProviderContext();
    // 如果已经保存过model_id,
    const initialProvider = modelConfig.model_id ? modelConfig.model.provider : defaultModelData.provider_name;
    const initialModelName = modelConfig.model_id ? modelConfig.model.name : defaultModelData.model;
    const initialModelId = modelConfig.model_id ? modelConfig.model_id : defaultModelData.id;

    const [provider, setProvider] = useState(initialProvider);
    const [modelName, setModelName] = useState(initialModelName);
    const [modelId, setModelId] = useState(initialModelId);
    const [parameterRules, setParameterRules] = useState<any>(null); //模型默认规则
    const handleChangeModel = ({ provider, model, modelId }: ModelProps) => {
        setProvider(provider);
        setModelName(model);
        setModelId(modelId);
        getModelParameterRules();
        console.log(model);
        let params = {
            stop: null,
        };
        parameterRules &&
            parameterRules.map((item) => {
                params[item.name] = item.default;
            });
        onModelChange(provider, model, modelId, params);
    };
    const getModelParameterRules = () => {
        fetchModelParameterRules(modelId).then((res: any) => {
            setParameterRules(res);
        });
    };
    const handleParamChange = (key: string, value) => {
        let completionParams = modelConfig.model.completion_params;
        onCompletionParamsChange({
            ...completionParams,
            [key]: value,
        });
    };

    const handleSwitch = (key: string, value: boolean, assignValue) => {
        let completionParams = modelConfig.completion_params;
        if (!value) {
            const newCompletionParams = { ...completionParams };
            delete newCompletionParams[key];
            onCompletionParamsChange(newCompletionParams);
        }
        if (value) {
            onCompletionParamsChange({
                ...completionParams,
                [key]: assignValue,
            });
        }
    };
    useEffect(() => {
        getModelParameterRules();
    }, []);
    return (
        <div className="w-[380px] border rounded-xl border-gray-100 bg-white shadow-xl p-6">
            <div className="text-[16px] font-medium text-[#252525] leading-7 mb-4">选择模型</div>
            <ModelSelector
                triggerClassName="rounded-xl h-9"
                defaultModel={modelId ? { provider, model: modelName, modelId } : undefined}
                modelList={textGenerationModelList}
                onSelect={handleChangeModel}
            />
            <div className="text-[16px] font-medium text-[#252525] leading-7 mt-6 mb-4">
                {t('common.modelProvider.parameters').toLocaleUpperCase()}
            </div>
            <div className="space-y-4">
                {parameterRules?.map((parameter) => (
                    <ParameterItem
                        key={`${modelName}-${parameter.name}`}
                        parameterRule={parameter}
                        value={modelConfig.model.completion_params?.[parameter.name]}
                        onChange={(v) => handleParamChange(parameter.name, v)}
                        onSwitch={(checked, assignValue) => handleSwitch(parameter.name, checked, assignValue)}
                    />
                ))}
            </div>
        </div>
    );
};

export default SelectMode;
