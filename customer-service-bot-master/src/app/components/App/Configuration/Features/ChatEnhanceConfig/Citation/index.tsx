'use client'
import React, { type FC } from 'react';
import { useTranslation } from 'react-i18next';
import FeaturePanel from '@/app/components/App/Configuration/Features/FeaturePanel';
import IconCitations from '@/assets/icons/citations.svg';

const Citation: FC = () => {
    const { t } = useTranslation();

    return (
        <FeaturePanel
            title={
                <div className='flex items-center gap-2'>
                    <div>{t('appDebug.feature.citation.title')}</div>
                </div>
            }
            headerIcon={<IconCitations className='w-4 h-4 fill-gray-550' />}
            headerRight={
                <div className='text-xs text-gray-500'>{t('appDebug.feature.citation.resDes')}</div>
            }
            noBodySpacing
        />
    )
}
export default React.memo(Citation);
