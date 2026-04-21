import { useState } from 'react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { SegmentationMode, SegmentationConfig, PreProcessingRule } from '@/types/datasets';

import RadioCard from '@/app/components/Widget/RadioCard';
import CustomParamConfig from './CustomParamConfig';

import IconFolder from '@/assets/icons/folder.svg';
import IconSettings from '@/assets/icons/settings.svg';

type SegmentMethodConfigProps = {
    segmentationType: SegmentationMode;
    segmentationConfig: SegmentationConfig;
    preProcessRules: PreProcessingRule[];
    onChangePreProcessRule: (value: PreProcessingRule[]) => void;
    onChangeType: (type: SegmentationMode) => void;
    onChangeConfig: (value: SegmentationConfig) => void;
    onConfirmPreview: () => void;
    onResetRules: () => void;
};

const SegmentMethodConfig: FC<SegmentMethodConfigProps> = ({
    onConfirmPreview,
    segmentationType,
    segmentationConfig,
    preProcessRules,
    onChangePreProcessRule,
    onChangeType,
    onChangeConfig,
    onResetRules,
}) => {
    const { t } = useTranslation();
    return (
        <div className="space-y-4">
            <RadioCard
                icon={<IconFolder className="w-5 h-5" />}
                title={t('datasetCreation.stepTwo.auto')}
                description={t('datasetCreation.stepTwo.autoDescription')}
                isChosen={segmentationType === SegmentationMode.AUTO}
                onChosen={() => onChangeType(SegmentationMode.AUTO)}
            />
            <RadioCard
                icon={<IconSettings className="w-5 h-5 fill-primary-500" />}
                title={t('datasetCreation.stepTwo.custom')}
                description={t('datasetCreation.stepTwo.customDescription')}
                isChosen={segmentationType === SegmentationMode.CUSTOM}
                onChosen={() => onChangeType(SegmentationMode.CUSTOM)}
                contentConfig={
                    <CustomParamConfig
                        onConfirmPreview={onConfirmPreview}
                        value={segmentationConfig}
                        preProcessRules={preProcessRules}
                        onChangePreProcessRule={onChangePreProcessRule}
                        onChange={onChangeConfig}
                        onResetRules={onResetRules}
                    />
                }
            />
        </div>
    );
};

export default SegmentMethodConfig;
