import type { FC } from 'react';
import { RiArrowDownSLine } from '@remixicon/react';
import classNames from '@/utils/classnames';
import type { ProviderModelOption, ModelItem } from '@/types/model';
import { MODEL_STATUS_TEXT, ModelStatusEnum } from '@/types/model';
import { useLanguage } from '@/context/i18n';
import ModelIcon from '../ModelIcon';
import ModelName from '../ModelName';
import { AlertTriangle } from '@/app/components/base/icons/src/vender/line/alertsAndFeedback';
import Tooltip from '@/app/components/Widget/Tooltip';

type ModelTriggerProps = {
    open: boolean;
    provider: ProviderModelOption;
    model: ModelItem;
    className?: string;
    readonly?: boolean;
};
const ModelTrigger: FC<ModelTriggerProps> = ({ open, provider, model, className, readonly }) => {
    const language = useLanguage();

    return (
        <div
            className={classNames(
                'group flex items-center px-2 h-8 rounded bg-gray-100',
                !readonly && 'hover:bg-gray-200 cursor-pointer',
                readonly && '!cursor-not-allowed opacity-45',
                className,
                open && '!bg-gray-200',
                model.status !== ModelStatusEnum.active && '!bg-[#FFFAEB]'
            )}
        >
            <ModelIcon className="shrink-0 mr-1.5" provider={provider} modelName={model.model} />
            <ModelName className="grow" modelItem={model} showFeatures showModelType={true} />
            {!readonly && (
                <div className="shrink-0 flex items-center justify-center w-4 h-4">
                    {model.status !== ModelStatusEnum.active ? (
                        <Tooltip popupContent={MODEL_STATUS_TEXT[model.status][language]}>
                            <AlertTriangle className="w-4 h-4 text-[#F79009]" />
                        </Tooltip>
                    ) : (
                        <RiArrowDownSLine className="w-3.5 h-3.5 text-gray-500" />
                    )}
                </div>
            )}
        </div>
    );
};

export default ModelTrigger;
