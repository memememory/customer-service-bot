'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocalStorageState } from 'ahooks';
import { isMobile } from 'react-device-detect';
import Chat from '../../ChatBox';
import classNames from '@/utils/classnames';
import CitationPanel from '../CitationPanel';
import type { ChatConfig, ChatItem, OnSend } from '../../types';
import { useChat } from '../../ChatBox/hooks';
import { getLastAnswer } from '../../utils';
import { useChatWithListContext } from '../Context';
import Header from '../Header';
import ConfigPanel from '../ConfigPanel';
import { fetchSuggestedQuestions, getUrl, stopChatMessageResponding } from '@/services/share';
import AnswerIcon from '@/app/components/Widget/Icons/AnswerIcon';

const ChatWrapper = () => {
    const {
        appParams,
        appPrevChatList,
        currentConversationId,
        currentConversationItem,
        inputsForms,
        newConversationInputs,
        handleNewConversationCompleted,
        isInstalledApp,
        appId,
        appMeta,
        handleFeedback,
        currentChatInstanceRef,
        appData,
        themeBuilder,
    } = useChatWithListContext();
    const appConfig = useMemo(() => {
        const config = appParams || {};

        return {
            ...config,
            supportFeedback: true,
            opening_statement: currentConversationId ? currentConversationItem?.introduction : (config as any).opening_statement,
        } as ChatConfig;
    }, [appParams, currentConversationItem?.introduction, currentConversationId]);
    const { chatList, chatListRef, handleUpdateChatList, handleSend, handleStop, isResponding, suggestedQuestions } = useChat(
        appConfig,
        {
            inputs: (currentConversationId ? currentConversationItem?.inputs : newConversationInputs) as any,
            promptVariables: inputsForms,
        },
        appPrevChatList
        // (taskId) => stopChatMessageResponding('', taskId, isInstalledApp, appId)
    );

    useEffect(() => {
        if (currentChatInstanceRef.current) currentChatInstanceRef.current.handleStop = handleStop;
    }, []);

    const doSend: OnSend = useCallback(
        (message, files, last_answer) => {
            const data: any = {
                query: message,
                inputs: currentConversationId ? currentConversationItem?.inputs : newConversationInputs,
                conversation_id: currentConversationId,
                parent_message_id: last_answer?.id || getLastAnswer(chatListRef.current)?.id || null,
            };

            // if (appConfig?.file_upload?.image.enabled && files?.length) data.files = files;

            // handleSend(getUrl('chat-messages', isInstalledApp, appId || ''), data, {
            handleSend('/web/chat', data, {
                onGetSuggestedQuestions: (conversationId) => fetchSuggestedQuestions({ conversationId }),
                onConversationComplete: currentConversationId ? undefined : handleNewConversationCompleted,
                isPublicAPI: !isInstalledApp,
            });
        },
        [
            chatListRef,
            appConfig,
            currentConversationId,
            currentConversationItem,
            handleSend,
            newConversationInputs,
            handleNewConversationCompleted,
            isInstalledApp,
            appId,
        ]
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

    const [lastMessageItem, setLastMessageItem] = useState<ChatItem | null>(null);

    useEffect(() => {
        setLastMessageItem(chatList[chatList.length - 1]);
    }, [chatList]);

    const [citationVisible, setCitationVisible] = useLocalStorageState('citationVisible', {
        defaultValue: true,
    });
    const onToggleCitation = useCallback(
        (visible: boolean, item?: ChatItem) => {
            setCitationVisible(visible);
            if (item) setLastMessageItem(item);
        },
        [citationVisible]
    );

    const chatNode = useMemo(() => {
        if (inputsForms.length) {
            return (
                <>
                    <Header title={currentConversationItem?.name || ''} onToggleCitationPanel={() => onToggleCitation(!citationVisible)} />
                    {!currentConversationId && (
                        <div className={`mx-auto w-full max-w-[720px] ${isMobile && 'px-4'}`}>
                            <div className="mb-6" />
                            <ConfigPanel />
                            <div
                                className="my-6 h-[1px]"
                                style={{
                                    background:
                                        'linear-gradient(90deg, rgba(242, 244, 247, 0.00) 0%, #F2F4F7 49.17%, rgba(242, 244, 247, 0.00) 100%)',
                                }}
                            />
                        </div>
                    )}
                </>
            );
        }

        return <Header title={currentConversationItem?.name || ''} onToggleCitationPanel={() => onToggleCitation(!citationVisible)} />;
    }, [currentConversationId, inputsForms, currentConversationItem, citationVisible, lastMessageItem]);

    const answerIcon =
        appData?.site && appData.site.use_icon_as_answer_icon ? (
            <AnswerIcon
                iconType={appData.site.icon_type}
                icon={appData.site.icon}
                background={appData.site.icon_background}
                imageUrl={appData.site.icon_url}
            />
        ) : null;

    return (
        <div className="flex justify-between h-full">
            <Chat
                className="grow"
                appData={appData}
                config={appConfig}
                chatList={chatList}
                isResponding={isResponding}
                showCitation={onToggleCitation}
                chatContainerInnerClassName={classNames('mx-auto pt-6 w-full max-w-full', isMobile && 'px-4')}
                chatFooterClassName="pb-2"
                chatFooterInnerClassName={classNames('mx-auto w-full max-w-full', isMobile && 'px-4')}
                onSend={doSend}
                onRegenerate={doRegenerate}
                onStopResponding={handleStop}
                chatNode={chatNode}
                allToolIcons={appMeta?.tool_icons || {}}
                onFeedback={handleFeedback}
                suggestedQuestions={suggestedQuestions}
                answerIcon={answerIcon}
                hideProcessDetail
                themeBuilder={themeBuilder}
                noSpacing={isMobile}
            />
            {lastMessageItem && !isMobile && citationVisible && appConfig?.retriever_resource?.enabled && (
                <CitationPanel data={lastMessageItem.citation} isResponding={isResponding} />
            )}
        </div>
    );
};

export default ChatWrapper;
