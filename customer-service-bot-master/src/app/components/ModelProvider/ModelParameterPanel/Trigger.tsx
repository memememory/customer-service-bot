import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { RiArrowDownSLine } from '@remixicon/react';
import type { ProviderModelOption, ModelItem, ModelProvider } from '@/types/model';
import { MODEL_STATUS_TEXT } from '@/types/model';
import { useLanguage } from '@/context/i18n';
import ModelIcon from '../ModelIcon';
import ModelName from '../ModelName';
import classNames from '@/utils/classnames';
import { useProviderContext } from '@/context/ProviderContext';
import IconSetting from '@/assets/icons/settings.svg';
import { AlertTriangle } from '@/app/components/base/icons/src/vender/line/alertsAndFeedback';
import Tooltip from '@/app/components/Widget/Tooltip';

export type TriggerProps = {
    disabled?: boolean;
    currentProvider?: ModelProvider | ProviderModelOption;
    currentModel?: ModelItem;
    providerName?: string;
    modelId?: string;
    hasDeprecated?: boolean;
    modelDisabled?: boolean;
    isInWorkflow?: boolean;
};
const Trigger: FC<TriggerProps> = ({
    disabled,
    currentProvider,
    currentModel,
    providerName,
    modelId,
    hasDeprecated,
    modelDisabled,
    isInWorkflow,
}) => {
    const { t } = useTranslation();
    const language = useLanguage();
    const { modelProviders } = useProviderContext();

    return (
        <div
            className={classNames(
                'relative flex items-center px-2 h-8 rounded-lg  cursor-pointer',
                !isInWorkflow && 'border hover:border-[1.5px]',
                !isInWorkflow && (disabled ? 'border-[#F79009] bg-[#FFFAEB]' : 'border-[#444CE7] bg-primary-50'),
                isInWorkflow && 'pr-[30px] bg-gray-100 border border-gray-100  hover:border-gray-200'
            )}
        >
            {currentProvider && <ModelIcon className="mr-1.5 !w-5 !h-5" provider={currentProvider} modelName={currentModel?.model} />}
            {!currentProvider && (
                <ModelIcon className="mr-1.5 !w-5 !h-5" provider={modelProviders.find((item) => item.name === providerName)} modelName={modelId} />
            )}
            {currentModel && (
                <ModelName
                    className="mr-1.5 text-gray-900"
                    modelItem={currentModel}
                    showMode
                    modeClassName={classNames(!isInWorkflow ? '!text-primary-500 !border-primary-500' : '!border-gray-300')}
                    showFeatures
                    featuresClassName={classNames(!isInWorkflow ? '!text-primary-500 !border-primary-500' : '!text-gray-500 !border-black/8')}
                />
            )}
            {!currentModel && <div className="mr-1 text-[13px] font-medium text-gray-900 truncate">{modelId}</div>}
            {disabled ? (
                <Tooltip
                    popupContent={
                        hasDeprecated
                            ? t('common.modelProvider.deprecated')
                            : modelDisabled && currentModel
                            ? MODEL_STATUS_TEXT[currentModel.status as string][language]
                            : ''
                    }
                >
                    <AlertTriangle className="w-4 h-4 text-[#F79009]" />
                </Tooltip>
            ) : (
                <IconSetting className={classNames(!isInWorkflow ? 'fill-primary-500' : 'fill-gray-550', 'shrink-0 w-4 h-4')} />
            )}
            {isInWorkflow && <RiArrowDownSLine className="absolute top-[9px] right-2 w-3.5 h-3.5 text-gray-500" />}
        </div>
    );
};

export default Trigger;
