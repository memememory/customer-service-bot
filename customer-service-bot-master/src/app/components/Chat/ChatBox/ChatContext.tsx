// 'use client';

import type { ReactNode } from 'react';
import { createContext, useContext } from 'use-context-selector';
import type { ChatProps } from './type';

export type ChatContextValue = Pick<
    ChatProps,
    | 'config'
    | 'isResponding'
    | 'chatList'
    | 'showPromptLog'
    | 'showCitation'
    | 'questionIcon'
    | 'answerIcon'
    | 'allToolIcons'
    | 'onSend'
    | 'onRegenerate'
    | 'onAnnotationEdited'
    | 'onAnnotationAdded'
    | 'onAnnotationRemoved'
    | 'onFeedback'
    | 'onQuestionChange'
>;

const ChatContext = createContext<ChatContextValue>({
    chatList: [],
});

type ChatContextProviderProps = {
    children: ReactNode;
} & ChatContextValue;

export const ChatContextProvider = ({
    children,
    config,
    isResponding,
    chatList,
    showPromptLog,
    showCitation,
    questionIcon,
    answerIcon,
    allToolIcons,
    onSend,
    onRegenerate,
    onAnnotationEdited,
    onAnnotationAdded,
    onAnnotationRemoved,
    onFeedback,
    onQuestionChange,
}: ChatContextProviderProps) => {
    return (
        <ChatContext.Provider
            value={{
                config,
                isResponding,
                chatList: chatList || [],
                showPromptLog,
                showCitation,
                questionIcon,
                answerIcon,
                allToolIcons,
                onSend,
                onRegenerate,
                onAnnotationEdited,
                onAnnotationAdded,
                onAnnotationRemoved,
                onFeedback,
                onQuestionChange,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChatContext = () => useContext(ChatContext);

export default ChatContext;
