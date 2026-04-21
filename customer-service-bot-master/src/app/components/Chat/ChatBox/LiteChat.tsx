'use client';

import type { FC, ReactNode } from 'react';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocalStorageState } from 'ahooks';
import { debounce } from 'lodash-es';
import classNames from '@/utils/classnames';

import { Button } from '@arco-design/web-react';
import { ChatContextProvider } from './ChatContext';
import TryToAsk from './TryToAsk';
import ChatInput from './ChatInput';

import { StopCircle } from '@/app/components/base/icons/src/vender/solid/mediaAndDevices';
import { ChatProps } from './type';
import { useCalculateSelectionPositionHook } from '../utils';
import ToolExtension from './ToolExtension';
import MobileQuestion from './Question/MobileQuestion';
import MobileAnswer from './Answer/MobileAnswer';

const Chat: FC<ChatProps> = ({
    className,
    appData,
    config,
    onSend,
    onRegenerate,
    chatList,
    isResponding,
    noStopResponding,
    onStopResponding,
    noChatInput,
    chatContainerClassName,
    chatContainerInnerClassName,
    chatFooterClassName,
    chatFooterInnerClassName,
    suggestedQuestions,
    // showPromptLog,
    showCitation,
    questionIcon,
    answerIcon,
    // allToolIcons,
    // onAnnotationAdded,
    // onAnnotationEdited,
    // onAnnotationRemoved,
    chatNode,
    onFeedback,
    // chatAnswerContainerInner,
    // hideProcessDetail,
    // hideLogModal,
    themeBuilder,
    noSpacing,
    addMark,
    onQuestionChange,
    logsList, // 是不是日志列表
}) => {
    const { t } = useTranslation();
    const [width, setWidth] = useState(0);

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const chatContainerInnerRef = useRef<HTMLDivElement>(null);
    const chatFooterRef = useRef<HTMLDivElement>(null);
    const chatFooterInnerRef = useRef<HTMLDivElement>(null);
    const userScrolledRef = useRef(false);

    const handleScrollToBottom = useCallback(() => {
        if (chatList.length > 1 && chatContainerRef.current && !userScrolledRef.current) {
            const chatContainerInner = chatContainerInnerRef.current;
            if (chatContainerInner) {
                chatContainerInner.scrollTop = chatContainerInner.scrollHeight;
            }
        }
    }, [chatList.length]);

    const handleWindowResize = useCallback(() => {
        if (chatContainerRef.current) {
            setWidth(document.body.clientWidth - (chatContainerRef.current?.clientWidth + 16) - 8);
        }

        if (chatContainerRef.current && chatFooterRef.current) {
            chatFooterRef.current.style.width = `${chatContainerRef.current.clientWidth}px`;
        }

        if (chatContainerInnerRef.current && chatFooterInnerRef.current) {
            chatFooterInnerRef.current.style.width = `${chatContainerInnerRef.current.clientWidth}px`;
        }
    }, []);

    // 优化：只在chatList长度变化时调用handleScrollToBottom
    useEffect(() => {
        handleScrollToBottom();
    }, [chatList.length, handleScrollToBottom]);

    // 优化：只在挂载时执行一次
    useEffect(() => {
        if (chatContainerRef.current) {
            requestAnimationFrame(() => {
                handleScrollToBottom();
                handleWindowResize();
            });
        }
    }, []);

    // 优化：使用防抖处理窗口resize事件
    useEffect(() => {
        const debouncedHandleWindowResize = debounce(handleWindowResize, 200);
        window.addEventListener('resize', debouncedHandleWindowResize);
        return () => {
            window.removeEventListener('resize', debouncedHandleWindowResize);
        };
    }, []);

    // 优化：只在chatFooterRef变化时观察大小调整
    useEffect(() => {
        if (chatFooterRef.current && chatContainerRef.current) {
            const resizeObserver = new ResizeObserver((entries) => {
                for (const entry of entries) {
                    const { blockSize } = entry.borderBoxSize?.[0] || {};

                    chatContainerRef.current!.style.paddingBottom = `${blockSize}px`;
                    handleScrollToBottom();
                }
            });

            resizeObserver.observe(chatFooterRef.current);

            return () => {
                resizeObserver.disconnect();
            };
        }
    }, [chatFooterRef, handleScrollToBottom]);

    useEffect(() => {
        const chatContainer = chatContainerRef.current;
        if (chatContainer) {
            const setUserScrolled = () => {
                if (chatContainer) userScrolledRef.current = chatContainer.scrollHeight - chatContainer.scrollTop >= chatContainer.clientHeight + 300;
            };
            chatContainer.addEventListener('scroll', setUserScrolled);
            return () => chatContainer.removeEventListener('scroll', setUserScrolled);
        }
    }, []);

    const hasTryToAsk = config?.suggested_questions_after_answer?.enabled && !!suggestedQuestions?.length && onSend;
    // 更新聊天列表 问题
    const [newValue, setNewValue] = useState('');
    const handleQuestionSaveClick = (newValue) => {
        setNewValue(newValue);
    };
    // console.log('handleCitationVisible', handleCitationVisible);
    // 选中文字工具栏功能
    const toolExtensionProp = useCalculateSelectionPositionHook();
    const { pageContainerRef, handleMouseUp } = toolExtensionProp;

    return (
        <ChatContextProvider
            config={config}
            chatList={chatList}
            isResponding={isResponding}
            // showPromptLog={showPromptLog}
            showCitation={showCitation}
            questionIcon={questionIcon}
            answerIcon={answerIcon}
            // allToolIcons={allToolIcons}
            onSend={onSend}
            onFeedback={onFeedback}
            onRegenerate={onRegenerate}
            onQuestionChange={handleQuestionSaveClick}
            // onAnnotationAdded={onAnnotationAdded}
            // onAnnotationEdited={onAnnotationEdited}
            // onAnnotationRemoved={onAnnotationRemoved}
        >
            <div className={classNames('relative h-full', className)} ref={pageContainerRef}>
                <div
                    ref={chatContainerRef}
                    className={classNames('relative h-full flex flex-col pb-20 overflow-y-hidden overflow-x-hidden', chatContainerClassName)}
                >
                    {chatNode}
                    <div
                        ref={chatContainerInnerRef}
                        className={classNames('w-full flex-1 h-full pb-2 overflow-y-auto', !noSpacing && 'px-8', chatContainerInnerClassName)}
                    >
                        {chatList.map((item, index) => {
                            if (item.isAnswer) {
                                const isLast = item.id === chatList[chatList.length - 1]?.id;

                                return (
                                    <MobileAnswer
                                        appData={appData}
                                        key={item.id}
                                        item={item}
                                        question={newValue ? newValue : chatList[index - 1]?.content}
                                        index={index}
                                        config={config}
                                        answerIcon={answerIcon}
                                        responding={isLast && isResponding}
                                        // allToolIcons={allToolIcons}
                                        // showPromptLog={showPromptLog}
                                        // chatAnswerContainerInner={chatAnswerContainerInner}
                                        // hideProcessDetail={hideProcessDetail}
                                        noChatInput={noChatInput}
                                        addMark={addMark}
                                        logsList={logsList}
                                        onMouseUp={handleMouseUp}
                                    />
                                );
                            }

                            return (
                                <MobileQuestion
                                    key={item.id}
                                    item={item}
                                    newValue={newValue}
                                    questionIcon={questionIcon}
                                    theme={themeBuilder?.theme}
                                    onMouseUp={handleMouseUp}
                                />
                            );
                        })}
                    </div>
                </div>
                {!logsList && (
                    <div
                        className={`absolute bottom-0 ${(hasTryToAsk || !noChatInput || !noStopResponding) && chatFooterClassName}`}
                        ref={chatFooterRef}
                        style={{
                            background: 'linear-gradient(0deg, #F9FAFB 40%, rgba(255, 255, 255, 0.00) 100%)',
                        }}
                    >
                        <div ref={chatFooterInnerRef} className={`${chatFooterInnerClassName}`}>
                            {!noStopResponding && isResponding && (
                                <div className="flex justify-center mb-2">
                                    <Button onClick={onStopResponding} type="default">
                                        <div className="flex items-center">
                                            <StopCircle className="mr-[5px] w-3.5 h-3.5 text-gray-500" />
                                            <span className="text-xs text-gray-500 font-normal">{t('appDebug.operation.stopResponding')}</span>
                                        </div>
                                    </Button>
                                </div>
                            )}
                            {hasTryToAsk && <TryToAsk suggestedQuestions={suggestedQuestions} onSend={onSend} />}
                            {!noChatInput && (
                                <ChatInput
                                    // visionConfig={config?.file_upload?.image}
                                    // speechToTextConfig={config?.speech_to_text}
                                    onSend={onSend}
                                    theme={themeBuilder?.theme}
                                    noSpacing={noSpacing}
                                />
                            )}
                        </div>
                        <div className="flex justify-center items-center text-center text-xs pb-1 text-gray-400">内容由AI生成，请仔细甄别</div>
                    </div>
                )}
                {
                    // 工具扩展按钮区  只有有appId 即debug模式才使用同义词
                    config.appId && <ToolExtension {...toolExtensionProp} />
                }
            </div>
        </ChatContextProvider>
    );
};

export default memo(Chat);
