'use client';
import type { FC } from 'react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBoolean } from 'ahooks';

import { useContext } from 'use-context-selector';
import ConfigContext from '@/context/DebugConfigContext';
import { useEventEmitterContextContext } from '@/context/EventEmitter';

import classNames from '@/utils/classnames';
import { getNewVar, getVars } from '@/utils/var';

import type { PromptItem } from '@/types/debug';
import { AppType, ModelModeType } from '@/types/app';

import PromptEditorHeightResizeWrap from './PromptEditorHeightResizeWrap';
import PromptEditor from '@/app/components/PromptEditor';

import style from './style.module.css';

export type ISimplePromptInput = {
    mode: AppType;
    promptTemplate: string;
    // promptVariables: PromptVariable[]
    readonly?: boolean;
    // onChange?: (prompt: string, promptVariables: PromptVariable[]) => void
    onChange?: (prompt: string) => void;
    noTitle?: boolean;
    gradientBorder?: boolean;
    editorHeight?: number;
    noResize?: boolean;
};

const Prompt: FC<ISimplePromptInput> = ({
    mode,
    promptTemplate,
    // promptVariables,
    readonly = false,
    onChange,
    noTitle,
    gradientBorder,
    editorHeight: initEditorHeight,
    noResize,
}) => {
    const { t } = useTranslation();
    const { eventEmitter } = useEventEmitterContextContext();

    const {
        modelConfig,
        // completionParams,
        datasetList,
        showSelectDataset,
        setModelConfig,
        setPrevPromptConfig,
        // setIntroduction,
        // hasSetBlockStatus,
        // externalDataToolsConfig,
    } = useContext(ConfigContext);

    const handleChange = (newTemplates: string, keys: string[]) => {
        // const newPromptVariables = keys.filter(key => !(key in promptVariablesObj) && !externalDataToolsConfig.find(item => item.variable === key)).map(key => getNewVar(key, ''))
        // if (newPromptVariables.length > 0) {
        //   setNewPromptVariables(newPromptVariables)
        //   setNewTemplates(newTemplates)
        //   showConfirmAddVar()
        //   return
        // }
        // onChange?.(newTemplates, [])
        onChange?.(newTemplates);
    };

    const minHeight = initEditorHeight || 228;
    const [editorHeight, setEditorHeight] = useState(minHeight);

    return (
        <div
            className={classNames(
                !readonly && gradientBorder ? `${style.gradientBorder}` : 'bg-[#F7F8FA]',
                'relative h-full rounded-xl overflow-hidden'
            )}
        >
            <div className="rounded-xl pt-1 pb-1 pr-1 h-full">
                {!noTitle && (
                    <div className="flex justify-between items-center pt-1 pl-4 pr-6 text-[#252525] font-bold">
                        <div className="flex items-center space-x-1">
                            <div className="h2">{mode !== AppType.Completion ? t('appDebug.chatSubTitle') : t('appDebug.completionSubTitle')}</div>
                        </div>
                    </div>
                )}
                <PromptEditorHeightResizeWrap
                    className="px-4 pt-2 min-h-full bg-[#F7F8FA] text-sm text-gray-700 rounded-xl"
                    // height={editorHeight}
                    minHeight={minHeight}
                    onHeightChange={setEditorHeight}
                    hideResize={noResize}
                    // footer={
                    // <div className="pl-4 pb-2 flex bg-white rounded-b-xl">
                    //     <div className="h-[18px] leading-[18px] px-1 rounded-md bg-gray-100 text-xs text-gray-500">
                    //         {promptTemplate ? promptTemplate.length : 0}
                    //     </div>
                    // </div>
                    // }
                >
                    <PromptEditor
                        className="min-h-[210px]"
                        compact
                        value={promptTemplate}
                        contextBlock={{
                            show: false,
                            // selectable: !hasSetBlockStatus.context,
                            datasets: datasetList.map((item) => ({
                                id: item.id,
                                name: item.name,
                                type: item.data_source_type,
                            })),
                            onAddContext: showSelectDataset,
                        }}
                        variableBlock={{
                            show: true,
                            //   variables: modelConfig.configs.prompt_variables.filter(item => item.type !== 'api').map(item => ({
                            //     name: item.name,
                            //     value: item.key,
                            //   })),
                        }}
                        externalToolBlock={{
                            show: true,
                            //   externalTools: modelConfig.configs.prompt_variables.filter(item => item.type === 'api').map(item => ({
                            //     name: item.name,
                            //     variableName: item.key,
                            //     icon: item.icon,
                            //     icon_background: item.icon_background,
                            //   })),
                            // onAddExternalTool: handleOpenExternalDataToolModal,
                        }}
                        historyBlock={{
                            show: false,
                            selectable: false,
                            history: {
                                user: '',
                                assistant: '',
                            },
                            onEditRole: () => {},
                        }}
                        queryBlock={{
                            show: false,
                            // selectable: !hasSetBlockStatus.query,
                        }}
                        onChange={(value) => {
                            handleChange?.(value, []);
                        }}
                        onBlur={() => {
                            handleChange(promptTemplate, getVars(promptTemplate));
                        }}
                        editable={!readonly}
                    />
                </PromptEditorHeightResizeWrap>
            </div>
        </div>
    );
};

export default React.memo(Prompt);
