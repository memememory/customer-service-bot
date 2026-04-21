'use client';
import { type FC } from 'react';
import { useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useBoolean } from 'ahooks';

import { Button } from '@arco-design/web-react';
import { IconLoop } from '@arco-design/web-react/icon';
import DebugWithSingleModel from './DebugWithSingleModel';

import { useEventEmitterContextContext } from '@/context/EventEmitter';

import type { Inputs } from '@/types/debug';
import type { ModelParameterPanelProps } from '@/app/components/ModelProvider/ModelParameterPanel';
import type { DebugWithSingleModelRefType } from './DebugWithSingleModel';

type IDebug = {
    isAPIKeySet: boolean;
    onSetting: () => void;
    inputs: Inputs;
    accessToken: string;
    modelParameterParams: Pick<ModelParameterPanelProps, 'setModel' | 'onCompletionParamsChange'>;
    // debugWithMultipleModel: boolean
    // multipleModelConfigs: ModelAndParameter[]
    // onMultipleModelConfigsChange: (multiple: boolean, modelConfigs: ModelAndParameter[]) => void
};

const DebugView: FC<IDebug> = ({
    isAPIKeySet = false,
    onSetting,
    inputs,
    accessToken,
    modelParameterParams,
    // debugWithMultipleModel,
    // multipleModelConfigs,
    // onMultipleModelConfigsChange,
}) => {
    const { t } = useTranslation();

    const { eventEmitter } = useEventEmitterContextContext();

    const debugWithSingleModelRef = useRef<DebugWithSingleModelRefType | null>(null);
    const handleClearConversation = () => {
        debugWithSingleModelRef.current?.handleRestart();
    };

    const clearConversation = async () => {
        handleClearConversation();
    };

    const checkCanSend = useCallback(() => {
        return true;
    }, [t]);

    return (
        <div className="grow flex flex-col border rounded bg-gray-50">
            <div className="shrink-0 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-neutral-950">{t('appDebug.inputs.title')}</div>
                    <Button type="outline" className="!px-1 !rounded" size="mini" onClick={clearConversation}>
                        <IconLoop className="text-primary-600" style={{ fontSize: '16px' }} />
                        <span className="text-primary-600 text-[13px] font-semibold">{t('common.operation.refresh')}</span>
                    </Button>
                </div>
            </div>
            <div className="flex flex-col grow">
                <div className="grow h-0 overflow-hidden">
                    <DebugWithSingleModel ref={debugWithSingleModelRef} checkCanSend={checkCanSend} accessToken={accessToken} />
                </div>
            </div>
        </div>
    );
};

export default DebugView;
