import { useCallback, useRef, useState } from 'react';

import { ORCHESTRATE_CHANGED } from './types';
import { ChatItem, ChatConfig } from '@/app/components/Chat/types';
import { useDebugConfigContext } from '@/context/DebugConfigContext';
import { useEventEmitterContextContext } from '@/context/EventEmitter';

export const useConfigFromDebugContext = () => {
    const {
        isAdvancedMode,
        modelConfig,
        appId,
        promptMode,
        chatPromptConfig,
        completionPromptConfig,
        datasetList,
        toolsList,
        datasetConfigs,
        responseModeConfigs,
        introduction,
        suggestedQuestions: openingSuggestedQuestions,
        suggestedQuestionsAfterAnswerConfig,
        citationConfig,
        personalizationConfig,
        moderationConfig,
        textToSpeechConfig,
        speechToTextConfig,
        // visionConfig,
        // annotationConfig,
        //   isFunctionCall,
    } = useDebugConfigContext();
    const postDatasets = datasetList.map(({ id }) => ({
        enabled: true,
        id,
    }));
    // const contextVar = modelConfig.configs.prompt_variables.find(item => item.is_context_var)?.key
    const config: ChatConfig = {
        appId,
        pre_prompt: !isAdvancedMode ? modelConfig.configs.prompt_template : '',
        prompt_type: promptMode,
        chat_prompt_config: isAdvancedMode ? chatPromptConfig : {},
        completion_prompt_config: isAdvancedMode ? completionPromptConfig : {},
        user_input_form: [],
        //   user_input_form: promptVariablesToUserInputsForm(modelConfig.configs.prompt_variables),
        //   dataset_query_variable: contextVar || '',
        dataset_configs: {
            ...datasetConfigs,
            datasets: [...postDatasets],
        },
        response_mode_configs: responseModeConfigs,
        opening_statement: introduction,
        retriever_resource: citationConfig,
        suggested_questions: openingSuggestedQuestions,
        suggested_questions_after_answer: suggestedQuestionsAfterAnswerConfig,
        more_like_this: {
            enabled: false,
        },
        text_to_speech: textToSpeechConfig,
        speech_to_text: speechToTextConfig,
        sensitive_word_avoidance: moderationConfig,
        personalization_config: personalizationConfig,
        // agent_mode: {
        //     ...modelConfig.agentConfig,
        //     strategy: isFunctionCall ? AgentStrategy.functionCall : AgentStrategy.react,
        // },

        // file_upload: {
        //     image: visionConfig,
        // },
        // annotation_reply: annotationConfig,
        // supportAnnotation: true,
        supportCitationHitInfo: true,
        status: '',
        tools_config: toolsList,
    };

    return config;
};

export const useFormattingChangedDispatcher = () => {
    const { eventEmitter } = useEventEmitterContextContext();

    const dispatcher = useCallback(() => {
        eventEmitter?.emit({
            type: ORCHESTRATE_CHANGED,
        } as any);
    }, [eventEmitter]);

    return dispatcher;
};

export const useFormattingChangedSubscription = (chatList: ChatItem[]) => {
    const { formattingChanged, setFormattingChanged } = useDebugConfigContext();
    const { eventEmitter } = useEventEmitterContextContext();
    eventEmitter?.useSubscription((v: any) => {
        if (v.type === ORCHESTRATE_CHANGED) {
            if (chatList.some((item) => item.isAnswer) && !formattingChanged) {
                setFormattingChanged(true);
            }
        }
    });
};
