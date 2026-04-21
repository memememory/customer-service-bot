'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Input, Message, Radio, Button } from '@arco-design/web-react';
import { useAppContext } from '@/context/AppContext';
import { providerModelList, defaultModel, setDefaultModel } from '@/services/user';
import ModelSelector from '@/app/components/ModelProvider/ModelSelector';
import { ModelProps } from '@/types/model';
import { formatModelType } from '@/app/components/ModelProvider/utils';
type AppEditModalProps = {
    type: any;
};

const modelDefault = ({ type }: AppEditModalProps) => {
    const { t } = useTranslation();
    const { userInfo, selectGoupId } = useAppContext();
    const [defaultLLMList, setDefaultLLMList] = useState<any>(null);
    const [providerModelData, setProviderModelData] = useState([]);
    const [provider, setProvider] = useState('');
    const [modelName, setModelName] = useState('');
    const [modelId, setModelId] = useState('');
    const groupId = localStorage.getItem('group_id');

    const getDefaultList = () => {
        defaultModel({
            group_id: groupId,
            model_type: type,
        }).then((res: any) => {
            setDefaultLLMList(res);
            setProvider(res.provider_name);
            setModelName(res.model);
            setModelId(res.id);
        });
    };
    const getModelList = () => {
        providerModelList({
            model_type: type,
            group_id: groupId,
        }).then((res: any) => {
            setProviderModelData(res);
        });
    };
    useEffect(() => {
        getModelList();
        getDefaultList();
    }, []);
    const handleChangeModel = ({ provider, model, modelId }: ModelProps) => {
        setProvider(provider);
        setModelName(model);
        setModelId(modelId);
        setDefaultModel({
            model_id: modelId,
            group_id: groupId,
        }).then((res: any) => {});
    };

    return (
        <>
            <div>
                <p className="mb-2">{formatModelType(type)}推理模型</p>
                <ModelSelector
                    triggerClassName="max-w-[295px]"
                    defaultModel={modelId ? { provider, model: modelName, modelId } : undefined}
                    modelList={providerModelData}
                    onSelect={handleChangeModel}
                />
            </div>
        </>
    );
};

export default modelDefault;
