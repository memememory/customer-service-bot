import { forwardRef, memo, useMemo, useCallback, useImperativeHandle } from 'react';

import { useAppContext } from '@/context/AppContext';
import { useDebugConfigContext } from '@/context/DebugConfigContext';
import { useConfigFromDebugContext } from '../hooks';
import Avatar from '@/app/components/Widget/Avatar';
import Chat from '@/app/components/Chat/ChatBox';
import { useChat } from '@/app/components/Chat/ChatBox/hooks';
import { OnSend } from '@/app/components/Chat/types';
import { getLastAnswer } from '@/app/components/Chat/utils';
import { fetchSuggestedQuestions } from '@/services/debug';
import type { ChatItem } from '@/app/components/Chat/types';

type DebugWithSingleModelProps = {
    checkCanSend?: () => boolean;
    accessToken: string;
};

export type DebugWithSingleModelRefType = {
    handleRestart: () => void;
};

const DebugWithSingleModel = forwardRef<DebugWithSingleModelRefType, DebugWithSingleModelProps>(({ checkCanSend, accessToken }, ref) => {
    const { userInfo } = useAppContext();
    const { modelConfig, appId, inputs, completionParams } = useDebugConfigContext();

    const config = useConfigFromDebugContext();
    const { chatList, chatListRef, suggestedQuestions, isResponding, handleSend, handleRestart, handleStop, handleUpdateChatList } = useChat(config, {
        inputs,
        promptVariables: [],
    });

    const configData = useMemo(
        () => ({
            ...config,
            model: {
                provider: modelConfig.provider,
                name: modelConfig.modelId,
                mode: modelConfig.mode,
                completion_params: completionParams,
            },
        }),
        [config, modelConfig, completionParams]
    );

    const doSend: OnSend = useCallback(
        (message, files, last_answer) => {
            if (checkCanSend && !checkCanSend()) {
                return;
            }

            const data: any = {
                query: message,
                inputs,
                model_config: configData,
                access_token: accessToken,
                source: 'console',
                parent_message_id: last_answer?.id || getLastAnswer(chatListRef.current)?.id || null,
            };

            handleSend(`/web/chat`, data, {
                // onGetConversationMessages: (conversationId, getAbortController) =>
                //     fetchConversationMessages(appId, conversationId, getAbortController),
                onGetSuggestedQuestions: (conversationId, getAbortController) =>
                    fetchSuggestedQuestions({ conversationId, accessToken }, getAbortController),
            });
        },
        [chatListRef, appId, configData, checkCanSend, handleSend, inputs]
    );

    const doRegenerate = useCallback(
        (chatItem: ChatItem) => {
            const index = chatList.findIndex((item) => item.id === chatItem.id);
            if (index === -1) return;

            const prevMessages = chatList.slice(0, index);
            const question = prevMessages.pop();
            const lastAnswer = getLastAnswer(prevMessages);

            if (!question) return;

            handleUpdateChatList(prevMessages);
            doSend(question.content, question.message_files, lastAnswer);
        },
        [chatList, handleUpdateChatList, doSend]
    );

    useImperativeHandle(
        ref,
        () => {
            return {
                handleRestart,
            };
        },
        [handleRestart]
    );

    return (
        <Chat
            config={config}
            chatList={chatList}
            isResponding={isResponding}
            chatContainerClassName="p-6"
            chatFooterClassName="px-6 pt-10 pb-4"
            suggestedQuestions={suggestedQuestions}
            onSend={doSend}
            onRegenerate={doRegenerate}
            onStopResponding={handleStop}
            showPromptLog
            questionIcon={<Avatar name={userInfo.name} size={40} />}
            // allToolIcons={allToolIcons}
            // onAnnotationEdited={handleAnnotationEdited}
            // onAnnotationAdded={handleAnnotationAdded}
            // onAnnotationRemoved={handleAnnotationRemoved}
            noSpacing
            addMark
        />
    );
});

export default memo(DebugWithSingleModel);
