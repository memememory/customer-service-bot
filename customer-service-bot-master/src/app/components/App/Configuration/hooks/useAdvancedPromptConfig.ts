import { useState } from 'react';
import { clone } from 'lodash-es';

import { DEFAULT_CHAT_PROMPT_CONFIG, DEFAULT_COMPLETION_PROMPT_CONFIG } from '@/config';

import type { ModelModeType } from '@/types/app';
import type { FormValue } from '@/types/model';
import type { ChatPromptConfig, CompletionPromptConfig, PromptMode } from '@/types/debug';

type Params = {
    appMode: string
    modelModeType: ModelModeType
    modelName: string
    promptMode: PromptMode
    prePrompt: string
    onUserChangedPrompt: () => void
    hasSetDataSet: boolean
    completionParams: FormValue
    setCompletionParams: (params: FormValue) => void
    setStop: (stop: string[]) => void
}

const useAdvancedPromptConfig = ({
    appMode,
    modelModeType,
    modelName,
    promptMode,
    prePrompt,
    onUserChangedPrompt,
    hasSetDataSet,
    completionParams,
    setCompletionParams,
    setStop,
}: Params) => {

    const [chatPromptConfig, setChatPromptConfig] = useState<ChatPromptConfig>(clone(DEFAULT_CHAT_PROMPT_CONFIG))
    const [completionPromptConfig, setCompletionPromptConfig] = useState<CompletionPromptConfig>(clone(DEFAULT_COMPLETION_PROMPT_CONFIG))

    return {
        chatPromptConfig,
        setChatPromptConfig,
        completionPromptConfig,
        setCompletionPromptConfig,
        // currentAdvancedPrompt,
        // setCurrentAdvancedPrompt,
        // hasSetBlockStatus,
        // setConversationHistoriesRole,
        // migrateToDefaultPrompt,
    }
}

export default useAdvancedPromptConfig