import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import ModelTag from '../ModelTag';
import { ModelFeatureEnum, ModelFeatureTextEnum } from '@/types/model';
import { MagicEyes } from '@/app/components/base/icons/src/vender/solid/mediaAndDevices';
import Tooltip from '@/app/components/Widget/Tooltip';

type FeatureIconProps = {
    feature: ModelFeatureEnum;
    className?: string;
};
const FeatureIcon: FC<FeatureIconProps> = ({ className, feature }) => {
    const { t } = useTranslation();

    if (feature === ModelFeatureEnum.vision) {
        return (
            <Tooltip
                popupContent={t('common.modelProvider.featureSupported', { feature: ModelFeatureTextEnum.vision })}
            >
                <div className="inline-block cursor-help">
                    <ModelTag className={`mr-0.5 !px-0 w-[18px] justify-center text-gray-500 ${className}`}>
                        <MagicEyes className="w-3 h-3" />
                    </ModelTag>
                </div>
            </Tooltip>
        );
    }

    return null;
};

export default FeatureIcon;
