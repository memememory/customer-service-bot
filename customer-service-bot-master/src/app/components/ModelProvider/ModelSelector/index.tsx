import type { FC } from 'react';
import { useState } from 'react';
import type { DefaultModel, ModelProps, ProviderModelOption, ModelItem } from '@/types/model';
import { useCurrentProviderAndModel } from '../hooks';
import ModelTrigger from './ModelTrigger';
import EmptyTrigger from './EmptyTrigger';
import DeprecatedModelTrigger from './DeprecatedModelTrigger';
import Popup from './ModelPopup';
import { PortalFollower, PortalFollowerContent, PortalFollowerTrigger } from '@/app/components/Widget/PortalFollower';

type ModelSelectorProps = {
    defaultModel?: DefaultModel;
    modelList: ProviderModelOption[];
    triggerClassName?: string;
    popupClassName?: string;
    onSelect?: (model: ModelProps) => void;
    readonly?: boolean;
};
const ModelSelector: FC<ModelSelectorProps> = ({ defaultModel, modelList, triggerClassName, popupClassName, onSelect, readonly }) => {
    const [open, setOpen] = useState(false);
    const { currentProvider, currentModel } = useCurrentProviderAndModel(modelList, defaultModel);

    const handleSelect = (provider: string, modelItem: ModelItem) => {
        setOpen(false);

        if (onSelect) onSelect({ provider, model: modelItem.model, modelId: modelItem.id });
    };

    const handleToggle = () => {
        if (readonly) return;

        setOpen((v) => !v);
    };

    return (
        <PortalFollower open={open} onOpenChange={setOpen} placement="bottom-start" offset={4}>
            <div className="relative">
                <PortalFollowerTrigger onClick={handleToggle} className="block">
                    {currentModel && currentProvider && (
                        <ModelTrigger open={open} provider={currentProvider} model={currentModel} className={triggerClassName} readonly={readonly} />
                    )}
                    {!currentModel && defaultModel && (
                        <DeprecatedModelTrigger
                            modelName={defaultModel?.model || ''}
                            providerName={defaultModel?.provider || ''}
                            className={triggerClassName}
                        />
                    )}
                    {!defaultModel && <EmptyTrigger open={open} className={triggerClassName} />}
                </PortalFollowerTrigger>
                <PortalFollowerContent className={`z-[1002] ${popupClassName}`}>
                    <Popup defaultModel={defaultModel} modelList={modelList} onSelect={handleSelect} />
                </PortalFollowerContent>
            </div>
        </PortalFollower>
    );
};

export default ModelSelector;
