'use client';

import type { RefObject } from 'react';
import { createContext, useContext } from 'use-context-selector';
import type { Callback, ChatConfig, ChatItem, Feedback } from '@/app/components/Chat/types';
import type { ThemeBuilder } from '@/app/components/Chat/EmbeddedChatBot/theme/theme-context';
import type { AppConversationData, AppData, AppMeta, ConversationItem } from '@/types/share';

export type ChatWithListContextValue = {
    appInfoError?: any;
    appInfoLoading?: boolean;
    appMeta?: AppMeta;
    appData?: AppData;
    appParams?: ChatConfig;
    currentConversationId: string;
    currentConversationItem?: ConversationItem;
    appPrevChatList: ChatItem[];
    appMessageListLoading?: boolean;
    pinnedConversationList: AppConversationData['data'];
    conversationList: AppConversationData['data'];
    showConfigPanelBeforeChat: boolean;
    newConversationInputs: Record<string, any>;
    handleNewConversationInputsChange: (v: Record<string, any>) => void;
    inputsForms: any[];
    handleNewConversation: () => void;
    handleStartChat: () => void;
    handleChangeConversation: (conversationId: string) => void;
    handlePinConversation: (conversationId: string) => void;
    handleUnpinConversation: (conversationId: string) => void;
    handleDeleteConversation: (conversationId: string) => void;
    renameConversationLoading: boolean;
    handleRenameConversation: (conversationId: string, newName: string, callback: Callback) => void;
    handleNewConversationCompleted: (newConversationId: string) => void;
    chatShouldReloadKey: string;
    isMobile: boolean;
    isInstalledApp: boolean;
    appId?: string;
    handleFeedback: (messageId: string, feedback: Feedback) => Promise<void>;
    currentChatInstanceRef: RefObject<{ handleStop: () => void }>;
    themeBuilder?: ThemeBuilder;
};

export const ChatWithListContext = createContext<ChatWithListContextValue>({
    currentConversationId: '',
    appPrevChatList: [],
    pinnedConversationList: [],
    conversationList: [],
    showConfigPanelBeforeChat: false,
    newConversationInputs: {},
    handleNewConversationInputsChange: () => {},
    inputsForms: [],
    handleNewConversation: () => {},
    handleStartChat: () => {},
    handleChangeConversation: () => {},
    handlePinConversation: () => {},
    handleUnpinConversation: () => {},
    handleDeleteConversation: () => {},
    renameConversationLoading: false,
    handleRenameConversation: () => {},
    handleNewConversationCompleted: () => {},
    chatShouldReloadKey: '',
    isMobile: false,
    isInstalledApp: false,
    handleFeedback: () => Promise.resolve(),
    currentChatInstanceRef: { current: { handleStop: () => {} } },
});
export const useChatWithListContext = () => useContext(ChatWithListContext);
