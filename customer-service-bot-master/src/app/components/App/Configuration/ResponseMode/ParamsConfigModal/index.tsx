'use client';

import { memo, useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Switch, InputNumber } from '@arco-design/web-react';
import { IconQuestionCircle } from '@arco-design/web-react/icon';

import { RESPONSE_MODE_DEFAULT } from '@/config';
import { useDebugConfigContext } from '@/context/DebugConfigContext';
import { useFormattingChangedDispatcher } from '../../DebugView/hooks';
import RadioGroup from '@/app/components/Widget/RadioGroup';
import RadioSimpleCard from '@/app/components/Widget/RadioSimpleCard';
import OperationBtn from '@/app/components/App/Configuration/common/OperationBtn';
import ModalBox from '@/app/components/Widget/Modal';
import { ResponseModeConfig, ResponseModeEnum } from '@/types/debug';

type ParamsConfigModalProps = {
    onSave: () => void;
};

const ParamsConfigModal = () => {
    const { t } = useTranslation();
    const { responseModeConfigs, setResponseModeConfigs } = useDebugConfigContext();
    const formattingChangedDispatcher = useFormattingChangedDispatcher();

    const [modeConfigVisible, setModeConfigVisible] = useState(false);
    const [tempResponseModeConfigs, setTempResponseModeConfigs] = useState(responseModeConfigs);
    const [qaConfigEnabled, setQaConfigEnabled] = useState(responseModeConfigs.qa_config?.enabled || false);

    const upperThreshold = useMemo(() => {
        return tempResponseModeConfigs.qa_config?.upper_threshold || RESPONSE_MODE_DEFAULT.qa_config.upper_threshold;
    }, [tempResponseModeConfigs.qa_config?.upper_threshold]);

    const lowerThreshold = useMemo(() => {
        return tempResponseModeConfigs.qa_config?.lower_threshold || RESPONSE_MODE_DEFAULT.qa_config.lower_threshold;
    }, [tempResponseModeConfigs.qa_config?.lower_threshold]);

    const handleSave = () => {
        setResponseModeConfigs(tempResponseModeConfigs);
        setModeConfigVisible(false);
        formattingChangedDispatcher();
    };
    const onChangeResponseMode = (value: string) => {
        if (value === tempResponseModeConfigs.type) return;
        if (value !== ResponseModeEnum.RAG_MODE) {
            setQaConfigEnabled(false);
        }
        setTempResponseModeConfigs({
            ...tempResponseModeConfigs,
            type: value as ResponseModeEnum,
            qa_config: null,
        });
    };

    const onChangeQAConfig = (checked: boolean) => {
        setQaConfigEnabled(checked);
        setTempResponseModeConfigs({
            ...tempResponseModeConfigs,
            qa_config: {
                ...tempResponseModeConfigs.qa_config,
                enabled: checked,
                upper_threshold: upperThreshold,
                lower_threshold: lowerThreshold,
            },
        });
    };

    const onChangeQAThreshold = (value: number, key: 'upper_threshold' | 'lower_threshold') => {
        setTempResponseModeConfigs({
            ...tempResponseModeConfigs,
            qa_config: {
                ...tempResponseModeConfigs.qa_config,
                [key]: value,
            },
        });
    };

    useEffect(() => {
        setTempResponseModeConfigs(responseModeConfigs);
        setQaConfigEnabled(responseModeConfigs.qa_config?.enabled);
    }, [responseModeConfigs]);

    return (
        <>
            <OperationBtn type="settings" actionName={t('common.operation.settings')} onClick={() => setModeConfigVisible(true)} />
            {modeConfigVisible && (
                <ModalBox
                    alignCenter={false}
                    visible={modeConfigVisible}
                    className="sm:min-w-[528px]"
                    onCancel={() => setModeConfigVisible(false)}
                    title={t('appDebug.feature.chatMode.title')}
                    footer={null}
                >
                    <RadioGroup className="mt-4" direction="vertical" value={tempResponseModeConfigs.type} onChange={onChangeResponseMode}>
                        <RadioSimpleCard
                            value={ResponseModeEnum.RAG_MODE}
                            title={t('appDebug.feature.chatMode.RAG')}
                            description={t('appDebug.feature.chatMode.RAGDesc')}
                            extra={
                                <div className="flex flex-col gap-y-2 mt-2">
                                    <div className="flex items-center text-xs text-neutral-950">
                                        <div>{t('appDebug.feature.chatMode.QAEnabledDesc')}</div>
                                        <IconQuestionCircle className="ml-1 mr-4 !text-gray-400" style={{ fontSize: 14 }} />
                                        <Switch
                                            size="small"
                                            checked={qaConfigEnabled}
                                            onChange={onChangeQAConfig}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                e.preventDefault();
                                            }}
                                        />
                                    </div>
                                    <div className="flex items-center text-xs text-neutral-950">
                                        <span>{t('appDebug.feature.chatMode.QAUpperThreshold')}</span>
                                        <InputNumber
                                            className="mx-1"
                                            style={{ width: 60 }}
                                            size="mini"
                                            defaultValue={upperThreshold}
                                            disabled={!qaConfigEnabled}
                                            min={0}
                                            max={1}
                                            step={0.01}
                                            onChange={(value) => onChangeQAThreshold(value, 'upper_threshold')}
                                        />
                                        <span>{t('appDebug.feature.chatMode.QAUpperThresholdSuffix')}</span>
                                    </div>
                                    <div className="flex items-center text-xs text-neutral-950">
                                        <span>{t('appDebug.feature.chatMode.QALowerThreshold')}</span>
                                        <InputNumber
                                            className="mx-1"
                                            style={{ width: 60 }}
                                            size="mini"
                                            defaultValue={lowerThreshold}
                                            disabled={!qaConfigEnabled}
                                            min={0}
                                            max={1}
                                            step={0.01}
                                            onChange={(value) => onChangeQAThreshold(value, 'lower_threshold')}
                                        />
                                        <span>{t('appDebug.feature.chatMode.QALowerThresholdSuffix')}</span>
                                    </div>
                                </div>
                            }
                        />
                        {/* <RadioSimpleCard
                            value={ResponseModeEnum.RETRIEVAL_MODE}
                            title={t('appDebug.feature.chatMode.retrieval')}
                            description={t('appDebug.feature.chatMode.retrievalDesc')}
                        />
                        <RadioSimpleCard
                            value={ResponseModeEnum.LLM_MODE}
                            title={t('appDebug.feature.chatMode.LLM')}
                            description={t('appDebug.feature.chatMode.LLMDesc')}
                        />
                        <RadioSimpleCard
                            value={ResponseModeEnum.FAQ_MODE}
                            title={t('appDebug.feature.chatMode.LLM_NLU')}
                            description={t('appDebug.feature.chatMode.LLM_NLUDesc')}
                        /> */}
                    </RadioGroup>
                    <div className="mt-6 flex justify-end">
                        <Button className="mr-2 flex-shrink-0" onClick={() => setModeConfigVisible(false)}>
                            {t('common.operation.cancel')}
                        </Button>
                        <Button type="primary" className="flex-shrink-0" onClick={handleSave}>
                            {t('common.operation.save')}
                        </Button>
                    </div>
                </ModalBox>
            )}
        </>
    );
};

export default memo(ParamsConfigModal);
