'use client';
import type { FC } from 'react';
import React from 'react';
import { useContext } from 'use-context-selector';

import SimplePromptInput from './SimplePromptInput';

import type { PromptItem } from '@/types/debug';
import { type AppType, ModelModeType } from '@/types/app';

export type IPromptProps = {
    mode: AppType;
    promptTemplate: string;
    // promptVariables: PromptVariable[]
    className?: string;
    readonly?: boolean;
    noTitle?: boolean;
    gradientBorder?: boolean;
    editorHeight?: number;
    noResize?: boolean;
    // onChange?: (prompt: string, promptVariables: PromptVariable[]) => void
    onChange?: (prompt: string) => void;
};

const Prompt: FC<IPromptProps> = ({
    mode,
    promptTemplate,
    // promptVariables,
    className,
    readonly = false,
    noTitle,
    gradientBorder,
    editorHeight,
    noResize,
    onChange,
}) => {
    return (
        <>
            <div className={`overflow-hidden h-[210px] ${className}`}>
                <SimplePromptInput
                    mode={mode}
                    promptTemplate={promptTemplate}
                    // promptVariables={promptVariables}
                    readonly={readonly}
                    onChange={onChange}
                    noTitle={noTitle}
                    gradientBorder={gradientBorder}
                    editorHeight={editorHeight}
                    noResize={noResize}
                />
            </div>
        </>
    );
};
export default React.memo(Prompt);
