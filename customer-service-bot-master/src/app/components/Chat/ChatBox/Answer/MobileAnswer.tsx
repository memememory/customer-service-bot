import type { FC, ReactNode } from 'react';
import { memo, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IconArrowRight, IconDown, IconUp } from '@arco-design/web-react/icon';

import { useChatContext } from '@/app/components/Chat/ChatBox/ChatContext';
import LoadingDot from '@/app/components/Widget/LoadingDot';
import AnswerIcon from '@/app/components/Widget/Icons/AnswerIcon';
import { AnswerTriangle } from '@/app/components/base/icons/src/vender/solid/general';
import SuggestedQuestions from './SuggestedQuestions';
import Operation from './Operation';
import ModalMark from '@/app/components/ModalMark';
import { formatLocaleTime } from '@/utils/dayjs';

import type { AppData } from '@/types/share';
import type { ChatConfig, ChatItem } from '../../types';
import classNames from '@/utils/classnames';
import LiteContent from './LiteContent';

type AnswerProps = {
    item: ChatItem;
    question: string;
    index: number;
    config?: ChatConfig;
    answerIcon?: ReactNode;
    responding?: boolean;
    // allToolIcons?: Record<string, string | Emoji>
    showPromptLog?: boolean;
    chatAnswerContainerInner?: string;
    hideProcessDetail?: boolean;
    appData?: AppData;
    noChatInput?: boolean;
    addMark?: boolean; // 是否有标注功能（调试页面新增标注）
    logsList?: boolean; // 是不是日志页面
    onMouseUp?: (e: any) => void; // 鼠标松开事件
};
const Answer: FC<AnswerProps> = ({
    item: initialItem,
    question,
    index,
    config,
    answerIcon,
    responding,
    // allToolIcons,
    showPromptLog,
    chatAnswerContainerInner,
    hideProcessDetail,
    appData,
    noChatInput,
    addMark,
    logsList,
    onMouseUp: handleMouseUp,
}) => {
    const { t } = useTranslation();
    const { showCitation } = useChatContext();
    const hasAgentThoughts = false; // TODO: !!agent_thoughts?.length

    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    const [showDeep, setShowDeep] = useState(true);
    const deepseek = () => {
        setShowDeep(!showDeep);
    };
    const [drawerVisible, setDrawerVisible] = useState(false);
    const [item, setItem] = useState(initialItem);
    const [markData, setMarkData] = useState({});
    useEffect(() => {
        setItem(initialItem);
    }, [initialItem]);

    const openDrawer = () => {
        console.log(item, question);
        let data = {
            answer: item.content,
            question: question,
            conversation_id: item.conversation_id,
        };
        setMarkData(data);
        setDrawerVisible(true);
    };

    const closeDrawer = () => {
        setDrawerVisible(false);
    };
    // 更新聊天记录答案
    const handleAnswerChange = (newAnswer) => {
        // 创建一个新的 item 对象，更新 content 属性
        const newItem = { ...item, content: newAnswer };
        setItem(newItem);
    };

    const {
        content,
        citation,
        reasoning_content,
        // agent_thoughts,
        // more,
        // annotation,
        workflowProcess,
    } = item;

    return (
        <div className="flex mb-6 last:mb-0" onMouseUp={handleMouseUp}>
            <div className="shrink-0 relative w-10 h-10">
                {answerIcon || <AnswerIcon />}
                {responding && (
                    <div className="absolute -top-[3px] -left-[3px] pl-[6px] flex items-center w-4 h-4 bg-white rounded-full shadow-xs border-[0.5px] border-gray-50">
                        <LoadingDot type="avatar" />
                    </div>
                )}
            </div>
            <div className="chat-answer-container group grow w-0 ml-4" ref={containerRef}>
                <div className={classNames('group relative pr-10 break-all', chatAnswerContainerInner)}>
                    <AnswerTriangle className="absolute -left-2 top-0 w-2 h-3 text-gray-100" />
                    <div
                        ref={contentRef}
                        className={classNames(
                            'relative inline-block px-4 py-3 max-w-full bg-gray-100 rounded-b-2xl rounded-tr-2xl text-sm text-gray-900',
                            workflowProcess && 'w-full'
                        )}
                    >
                        {responding && !content && !reasoning_content && !hasAgentThoughts && (
                            <div className="flex items-center justify-center w-6 h-5">
                                <LoadingDot type="text" />
                            </div>
                        )}
                        {reasoning_content && !hasAgentThoughts && (
                            <>
                                <div className="bg-gray-200 pl-3 pt-1 pb-1 mb-1 rounded-lg  text-xs flex items-center max-w-28">
                                    已深度思考
                                    {showDeep ? (
                                        <IconDown className="ml-5 cursor-pointer" onClick={deepseek} />
                                    ) : (
                                        <IconUp className="ml-5 cursor-pointer" onClick={deepseek} />
                                    )}
                                </div>
                                {showDeep && (
                                    <div className="text-gray-400 border-l-2 border-gray-300 pl-3 mb-2 text-xs leading-normal">
                                        <LiteContent item={item} reasoning={true} />
                                    </div>
                                )}
                            </>
                        )}
                        {content && !hasAgentThoughts && (
                            <>
                                <LiteContent item={item} />
                            </>
                        )}
                        <SuggestedQuestions item={item} />
                        {!responding && (
                            <div className="flex items-center justify-between mt-2">
                                {/* {config?.retriever_resource?.enabled && showCitation && citation?.length > 0 && (
                                    <div
                                        className="h-[20px] px-2 text-xs leading-5 text-gray-500 border border-gray-200 bg-white rounded cursor-pointer"
                                        onClick={() => showCitation(true, item)}
                                    >
                                        <span>{t('share.chat.citation.btnText')}</span>
                                        <IconArrowRight className="ml-1" />
                                    </div>
                                )} */}
                                <Operation
                                    className="ml-auto"
                                    hasWorkflowProcess={!!workflowProcess}
                                    // maxSize={containerWidth - contentWidth - 4}
                                    // contentWidth={contentWidth}
                                    item={item}
                                    question={question}
                                    index={index}
                                    showPromptLog={showPromptLog}
                                    noChatInput={noChatInput}
                                    addMark={addMark}
                                    logsList={logsList}
                                    onDrawer={openDrawer}
                                />
                            </div>
                        )}
                    </div>
                    {item.created_time && (
                        <div className="mb-4 ml-2 text-xs font-normal text-black/50 leading-5">{formatLocaleTime(item.created_time)}</div>
                    )}
                </div>
            </div>
            {drawerVisible && (
                <ModalMark
                    botId={config.appId}
                    flag="chat"
                    visible={drawerVisible}
                    onClose={closeDrawer}
                    item={markData}
                    onAnswerChange={handleAnswerChange}
                />
            )}
        </div>
    );
};

export default memo(Answer);
