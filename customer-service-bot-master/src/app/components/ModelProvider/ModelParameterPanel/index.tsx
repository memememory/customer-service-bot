import type { FC, ReactNode } from 'react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMount } from 'ahooks';
import { Transition } from '@headlessui/react';
import classNames from '@/utils/classnames';

import useRequest from '@/hooks/useRequest';
import { fetchModelParameterRules } from '@/services/model';

import { useTextGenerationCurrentProviderAndModelAndModelList } from '../hooks';

import { PortalFollower, PortalFollowerContent, PortalFollowerTrigger } from '@/app/components/Widget/PortalFollower';
import ModelSelector from '../ModelSelector';
import ParameterItem from './ParameterItem';
import Trigger from './Trigger';
import type { TriggerProps } from './Trigger';
import { FormValue, DefaultModel, ModelProps, ModelTypeEnum, ModelStatusEnum, ModelParameterRule } from '@/types/model';
import type { ParameterValue } from './type';

export type ModelParameterPanelProps = {
    popupClassName?: string;
    portalToFollowElemContentClassName?: string;
    isAdvancedMode: boolean;
    mode: string;
    modelId: string;
    modelName: string;
    provider: string;
    setModel: (model: { modelId: string; modelName: string; provider: string; mode?: string; features?: string[] }) => void;
    completionParams?: FormValue;
    onCompletionParamsChange?: (newParams: FormValue) => void;
    hideDebugWithMultipleModel?: boolean;
    debugWithMultipleModel?: boolean;
    onDebugWithMultipleModelChange?: () => void;
    renderTrigger?: (v: TriggerProps) => ReactNode;
    readonly?: boolean;
    isInWorkflow?: boolean;
};

const ModelParameterPanel: FC<ModelParameterPanelProps> = ({
    popupClassName,
    portalToFollowElemContentClassName,
    isAdvancedMode,
    modelId,
    modelName,
    provider,
    setModel,
    completionParams,
    onCompletionParamsChange,
    hideDebugWithMultipleModel,
    debugWithMultipleModel,
    onDebugWithMultipleModelChange,
    renderTrigger,
    readonly,
    isInWorkflow,
}) => {
    const { t } = useTranslation();

    const [open, setOpen] = useState(false);

    const { currentProvider, currentModel, activeTextGenerationModelList } = useTextGenerationCurrentProviderAndModelAndModelList({
        provider,
        model: modelName,
        modelId,
    });

    const { data: parameterRules, loading, runAsync: getModelParameterRules } = useRequest(fetchModelParameterRules);

    const hasDeprecated = !currentProvider || !currentModel;
    const modelDisabled = currentModel?.status !== ModelStatusEnum.active;
    const handleParamChange = (key: string, value: ParameterValue) => {
        onCompletionParamsChange({
            ...completionParams,
            [key]: value,
        });
    };

    const handleSwitch = (key: string, value: boolean, assignValue: ParameterValue) => {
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

    const handleChangeModel = ({ provider, model, modelId }: ModelProps) => {
        const targetProvider = activeTextGenerationModelList.find((modelItem) => modelItem.provider_name === provider);
        const targetModelItem = targetProvider?.models.find((modelItem) => modelItem.model === model);

        setModel({
            modelId,
            modelName: model,
            provider,
            mode: targetModelItem?.mode as string,
            features: targetModelItem?.features || [],
        });

        getModelParameterRules(modelId);
        // 20250207根据切换的mode来改变数据，默认要选中
        let params = {
            stop: null,
        };
        parameterRules &&
            parameterRules.map((item) => {
                params[item.name] = item.default;
            });
        onCompletionParamsChange(params);
    };

    useMount(async () => {
        if (provider && modelId) {
            await getModelParameterRules(modelId);
        }
    });

    return (
        <PortalFollower open={open} onOpenChange={setOpen} placement={isInWorkflow ? 'left' : 'bottom-end'} offset={4}>
            <PortalFollowerTrigger
                onClick={() => {
                    if (readonly) return;
                    setOpen((v) => !v);
                }}
                className="block"
            >
                <Trigger
                    // disabled={disabled}
                    isInWorkflow={isInWorkflow}
                    modelDisabled={modelDisabled}
                    hasDeprecated={hasDeprecated}
                    currentProvider={currentProvider}
                    currentModel={currentModel}
                    providerName={provider}
                    modelId={modelId}
                />
            </PortalFollowerTrigger>
            <PortalFollowerContent className="z-[60]">
                <div className={classNames(popupClassName, 'w-[496px] border rounded border-gray-100 bg-white shadow-xl')}>
                    <div className={classNames('max-h-[480px] overflow-y-auto', !isInWorkflow && 'px-6 pt-6 pb-8', isInWorkflow && 'p-6')}>
                        <div className="flex items-center justify-between h-8">
                            <div className={classNames('text-base font-semibold text-gray-950 shrink-0', isInWorkflow && 'text-xs')}>
                                {t('common.modelProvider.model').toLocaleUpperCase()}
                            </div>
                            <ModelSelector
                                triggerClassName="max-w-[295px]"
                                defaultModel={provider || modelId ? { provider, model: modelName, modelId } : undefined}
                                modelList={activeTextGenerationModelList}
                                onSelect={handleChangeModel}
                            />
                        </div>
                        <div className="flex items-center justify-between py-4 mt-5 border-t border-gray-200">
                            <div className={classNames('text-base font-semibold text-gray-900', isInWorkflow && 'text-sm')}>
                                {t('common.modelProvider.parameters').toLocaleUpperCase()}
                            </div>
                        </div>
                        <div className="space-y-4">
                            {!loading &&
                                parameterRules?.map((parameter) => (
                                    <ParameterItem
                                        key={`${modelName}-${parameter.name}`}
                                        parameterRule={parameter}
                                        value={completionParams?.[parameter.name]}
                                        onChange={(v) => handleParamChange(parameter.name, v)}
                                        onSwitch={(checked, assignValue) => handleSwitch(parameter.name, checked, assignValue)}
                                        isInWorkflow={isInWorkflow}
                                    />
                                ))}
                        </div>
                    </div>
                </div>
            </PortalFollowerContent>
        </PortalFollower>
    );
};

export default ModelParameterPanel;
