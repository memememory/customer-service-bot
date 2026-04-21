'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { useContext } from 'use-context-selector';
import { useModalContext } from '@/context/ModalContext';
import ConfigContext from '@/context/DebugConfigContext';
import OperationBtn from '@/app/components/App/Configuration/common/OperationBtn';
import FeaturePanel from '../../FeaturePanel';
import IconEqualizer from '@/assets/icons/equalizer.svg';
import { useFormattingChangedDispatcher } from '../../../DebugView/hooks';

const PersonalizedConfigPanel = () => {
    const { t } = useTranslation();
    const { setShowPersonalizationConfigModal } = useModalContext();
    const { personalizationConfig, setPersonalizationConfig } = useContext(ConfigContext);
    const formattingChangedDispatcher = useFormattingChangedDispatcher();

    return (
        <FeaturePanel
            className="mt-4"
            headerIcon={<IconEqualizer className="w-4 h-4 fill-gray-550" />}
            title={t('appDebug.feature.personalization.title')}
            headerRight={
                <div className="flex items-center gap-1">
                    <div className="text-xs text-gray-500">{t('appDebug.feature.personalization.resDes')}</div>
                    <OperationBtn
                        type="settings"
                        actionName={t('common.operation.settings')}
                        onClick={() =>
                            setShowPersonalizationConfigModal({
                                payload: personalizationConfig,
                                onSaveCallback: (newConfig) => {
                                    setPersonalizationConfig(newConfig);
                                    // 当个性化配置保存时，触发格式变更通知，同步到提示词
                                    formattingChangedDispatcher();
                                },
                            })
                        }
                    />
                </div>
            }
            noBodySpacing
        />
    );
};

export default React.memo(PersonalizedConfigPanel);
