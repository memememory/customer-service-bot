'use client';

import type { FC } from 'react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { useDebugConfigContext } from '@/context/DebugConfigContext';
import { useFormattingChangedDispatcher } from '../DebugView/hooks';
import FeaturePanel from '../Features/FeaturePanel';
import ParamsConfigModal from './ParamsConfigModal';
import { ResponseModeConfig, ResponseModeEnum } from '@/types/debug';
import IconChat from '@/assets/icons/chat.svg';

import { type DatasetInfo } from '@/types/datasets';

const ResponseModePanel: FC = () => {
    const { t } = useTranslation();
    const { responseModeConfigs, setResponseModeConfigs } = useDebugConfigContext();

    const formattingChangedDispatcher = useFormattingChangedDispatcher();

    const handleSave = (newResponseModeConfig: ResponseModeConfig) => {
        setResponseModeConfigs(newResponseModeConfig);
        formattingChangedDispatcher();
    };

    const renderInfo = () => {
        let prefix = '';
        let suffix = '';
        if (responseModeConfigs.type === ResponseModeEnum.RAG_MODE) {
            prefix = t('appDebug.feature.chatMode.RAG');
        } else if (responseModeConfigs.type === ResponseModeEnum.RETRIEVAL_MODE) {
            prefix = t('appDebug.feature.chatMode.retrieval');
        } else if (responseModeConfigs.type === ResponseModeEnum.LLM_MODE) {
            prefix = t('appDebug.feature.chatMode.LLM');
        } else if (responseModeConfigs.type === ResponseModeEnum.FAQ_MODE) {
            prefix = t('appDebug.feature.chatMode.LLM_NLU');
        }
        suffix = responseModeConfigs.qa_config?.enabled ? t('appDebug.feature.chatMode.QAEnabled') : '';
        if (suffix) suffix = ` · ${suffix}`;

        return `${prefix}${suffix}`;
    };

    return (
        <FeaturePanel
            className="mt-4"
            headerIcon={<IconChat className="w-4 h-4 fill-gray-550" />}
            title={t('appDebug.feature.chatMode.title')}
            headerRight={
                <div className="flex items-center gap-1">
                    {/* <div className="text-xs text-gray-500">{renderInfo()}</div> */}
                    <ParamsConfigModal />
                </div>
            }
            noBodySpacing={false}
        >
            {!responseModeConfigs.type && (
                <div className="mt-1 px-3 pb-3">
                    <div className="pt-2 pb-1 text-xs text-gray-500">{renderInfo() || t('appDebug.feature.chatMode.noConfig')}</div>
                </div>
            )}
        </FeaturePanel>
    );
};

export default React.memo(ResponseModePanel);
