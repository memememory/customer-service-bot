import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import type { DefaultModel, ProviderModelOption, ModelItem } from '@/types/model';
// import { useUpdateModelList, useUpdateModelProviders } from '../hooks';
import classNames from '@/utils/classnames';
import { useLanguage } from '@/context/i18n';
import { ConfigurationMethodEnum, MODEL_STATUS_TEXT, ModelStatusEnum } from '@/types/model';
import { Check } from '@/app/components/base/icons/src/vender/line/general';
// import { useModalContext } from '@/context/ModalContext';
import { useProviderContext } from '@/context/ProviderContext';
import Tooltip from '@/app/components/Widget/Tooltip';
import ModelIcon from '../ModelIcon';
import ModelName from '../ModelName';

type ModelPopupItemProps = {
    defaultModel?: DefaultModel;
    model: ProviderModelOption;
    onSelect: (provider: string, model: ModelItem) => void;
};
const ModelPopupItem: FC<ModelPopupItemProps> = ({ defaultModel, model, onSelect }) => {
    const { t } = useTranslation();
    const language = useLanguage();
    const { modelProviders } = useProviderContext();
    // const { setShowModelModal } = useModalContext();
    // const updateModelList = useUpdateModelList();
    // const updateModelProviders = useUpdateModelProviders();
    const currentProvider = modelProviders.find((item) => item.name === model.provider_name)!;

    const isChecked = (modelItem: ModelItem) => {
        return defaultModel?.model === modelItem.model && defaultModel?.provider === currentProvider?.name;
    };
    const handleSelect = (provider: string, modelItem: ModelItem) => {
        if (modelItem.status !== ModelStatusEnum.active) return;

        onSelect(provider, modelItem);
    };
    // const handleOpenModelModal = () => {
    //     setShowModelModal({
    //         payload: {
    //             currentProvider,
    //             currentConfigurationMethod: ConfigurationMethodEnum.predefinedModel,
    //         },
    //         onSaveCallback: () => {
    //             updateModelProviders();

    //             const modelType = model.models[0].model_type;

    //             if (modelType) updateModelList(modelType);
    //         },
    //     });
    // };

    return (
        <div className="mb-1">
            <div className="flex items-center px-3 h-[22px] text-xs font-medium text-gray-500">{model.labels[language] || model.labels.en_US}</div>
            {model.models.map((modelItem) => (
                <Tooltip
                    key={modelItem.model}
                    popupContent={modelItem.status !== ModelStatusEnum.active ? MODEL_STATUS_TEXT[modelItem.status][language] : undefined}
                    position="right"
                >
                    <div
                        key={modelItem.model}
                        className={classNames(
                            'group relative flex items-center px-3 py-1.5 h-8 rounded-lg',
                            modelItem.status === ModelStatusEnum.active ? 'cursor-pointer hover:bg-gray-50' : 'cursor-not-allowed hover:bg-gray-50/60'
                        )}
                        onClick={() => handleSelect(model.provider_name, modelItem)}
                    >
                        <ModelIcon
                            className={classNames('shrink-0 mr-2 w-4 h-4', modelItem.status !== ModelStatusEnum.active && 'opacity-60')}
                            provider={model}
                            modelName={modelItem.model}
                        />
                        <ModelName
                            className={classNames(
                                'grow text-sm font-normal text-gray-900',
                                modelItem.status !== ModelStatusEnum.active && 'opacity-60'
                            )}
                            modelItem={modelItem}
                            showFeatures
                            showModelType={true}
                        />
                        {isChecked(modelItem) && <Check className="shrink-0 w-4 h-4 text-primary-600" />}
                        {/* {modelItem.status === ModelStatusEnum.noConfigure && (
                            <div
                                className="hidden group-hover:block text-xs font-medium text-primary-600 cursor-pointer"
                                onClick={handleOpenModelModal}
                            >
                                {t('common.operation.add').toLocaleUpperCase()}
                            </div>
                        )} */}
                    </div>
                </Tooltip>
            ))}
        </div>
    );
};

export default ModelPopupItem;
