import { FC, PropsWithChildren } from 'react';
import classNames from '@/utils/classnames';
import { useLanguage } from '@/context/i18n';
import type { ModelItem } from '@/types/model';
import ModelTag from '../ModelTag';
import FeatureIcon from './FeatureIcon';
import { formatModelType, formatContextSize } from '../utils';

type ModelNameProps = PropsWithChildren<{
    modelItem: ModelItem;
    className?: string;
    showModelType?: boolean;
    modelTypeClassName?: string;
    showMode?: boolean;
    modeClassName?: string;
    showFeatures?: boolean;
    featuresClassName?: string;
    showContextSize?: boolean;
}>;

const ModelName: FC<ModelNameProps> = ({
    modelItem,
    className,
    showModelType,
    modelTypeClassName,
    showMode,
    modeClassName,
    children,
    showFeatures,
    featuresClassName,
    showContextSize,
}) => {
    const language = useLanguage();

    return (
        <div className={classNames('flex items-center truncate text-sm font-medium text-gray-800', className)}>
            <div className="truncate" title={modelItem.labels[language] || modelItem.labels.en_US}>
                {modelItem.labels[language] || modelItem.labels.en_US}
                {showModelType}
            </div>
            {showModelType && modelItem.model_type && (
                <ModelTag className={classNames('ml-1', modelTypeClassName)}>{formatModelType(modelItem.model_type)}</ModelTag>
            )}
            {modelItem.mode && showMode && (
                <ModelTag className={classNames('ml-1', modeClassName)}>{(modelItem.mode as string).toLocaleUpperCase()}</ModelTag>
            )}
            {showFeatures && modelItem.features?.map((feature) => <FeatureIcon key={feature} feature={feature} className={featuresClassName} />)}
            {showContextSize && modelItem.model_properties.context_size && (
                <ModelTag className="ml-1">{formatContextSize(modelItem.model_properties.context_size as number)}</ModelTag>
            )}
            {children}
        </div>
    );
};

export default ModelName;
