'use client';

import React, { FC } from 'react';
import GroupHeader from '@/app/components/App/Configuration/common/GroupHeader';
import { useTranslation } from 'react-i18next';
import Moderation from './Moderation';
// import Annotation from './Annotation'
import type { EmbeddingModelConfig } from '@/app/components/App/Annotation/type';

export type ToolboxProps = {
    showModerationSettings: boolean;
    // showAnnotation: boolean;
    // onEmbeddingChange: (embeddingModel: EmbeddingModelConfig) => void;
    // onScoreChange: (score: number, embeddingModel?: EmbeddingModelConfig) => void;
};

const Toolbox: FC<ToolboxProps> = ({ showModerationSettings }) => {
    const { t } = useTranslation();

    return (
        <div className="mt-7">
            <GroupHeader name={t('appDebug.feature.toolbox.title')} />
            {showModerationSettings && <Moderation />}
        </div>
    );
};
export default React.memo(Toolbox);
