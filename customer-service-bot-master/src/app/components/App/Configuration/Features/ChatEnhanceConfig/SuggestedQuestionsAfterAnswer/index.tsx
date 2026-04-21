'use client'
import type { FC } from 'react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import FeaturePanel from '@/app/components/App/Configuration/Features/FeaturePanel';
import IconSuggestedQuestionsAnswer from '@/app/components/App/Configuration/common/icons/suggestedQuestionsAnswer.svg';
import Tooltip from '@/app/components/Widget/Tooltip';

const SuggestedQuestionsAfterAnswer: FC = () => {
    const { t } = useTranslation();

    return (
        <FeaturePanel
            title={
                <div className='flex items-center gap-1'>
                    <div>{t('appDebug.feature.suggestedQuestionsAfterAnswer.title')}</div>
                    <Tooltip
                        popupContent={
                            <div className='w-[180px]'>
                                {t('appDebug.feature.suggestedQuestionsAfterAnswer.description')}
                            </div>
                        }
                    />
                </div>
            }
            headerIcon={<IconSuggestedQuestionsAnswer />}
            headerRight={
                <div className='text-xs text-gray-500'>{t('appDebug.feature.suggestedQuestionsAfterAnswer.resDes')}</div>
            }
            noBodySpacing
        />
    )
}
export default React.memo(SuggestedQuestionsAfterAnswer)
