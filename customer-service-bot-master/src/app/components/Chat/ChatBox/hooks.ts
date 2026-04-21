import { useRef, useState, useCallback, useEffect } from 'react';
import { getUrlParam } from '@/utils';
import { Message } from '@arco-design/web-react';
import { useTranslation } from 'react-i18next';
import { AxiosHeaders } from 'axios';
import { produce, setAutoFreeze } from 'immer';
import { ssePost } from '@/common/fetch';
import { formatLocaleTime } from '@/utils/dayjs';
import { replaceStringWithValues } from '@/app/components/App/Configuration/PromptValuePanel/util';
import type { ChatConfig, ChatItem, Inputs, PromptVariable, VisionFile } from '../types';
import { agentUserRoute, humanAgentList, agentDel, agentChangestatus, checkUserStatus } from '@/services/user';

type GetAbortController = (abortController: AbortController) => void;
type SendCallback = {
    onGetConversationMessages?: (conversationId: string, getAbortController: GetAbortController) => Promise<any>;
    onGetSuggestedQuestions?: (responseItemId: string, getAbortController: GetAbortController) => Promise<any>;
    onConversationComplete?: (conversationId: string) => void;
    isPublicAPI?: boolean;
};

export const useCheckPromptVariables = () => {
    const { t } = useTranslation();

    const checkPromptVariables = useCallback(
        (promptVariablesConfig: { inputs: Inputs; promptVariables: PromptVariable[] }) => {
            const { promptVariables, inputs } = promptVariablesConfig;
            let hasEmptyInput = '';
            const requiredVars = promptVariables.filter(({ key, name, required, type }) => {
                if (type !== 'string' && type !== 'paragraph' && type !== 'select') return false;
                const res = !key || !key.trim() || !name || !name.trim() || required || required === undefined || required === null;
                return res;
            });

            if (requiredVars?.length) {
                requiredVars.forEach(({ key, name }) => {
                    if (hasEmptyInput) return;

                    if (!inputs[key]) hasEmptyInput = name;
                });
            }

            if (hasEmptyInput) {
                Message.error(t('appDebug.errorMessage.valueOfVarRequired', { key: hasEmptyInput }));
                return false;
            }
        },
        [t]
    );

    return checkPromptVariables;
};

export const useChat = (
    config?: ChatConfig,
    promptVariablesConfig?: {
        inputs: Inputs;
        promptVariables: PromptVariable[];
    },
    prevChatList?: ChatItem[],
    stopChat?: (taskId: string) => void
) => {
    const { t } = useTranslation();
    // 声明全局的 WebSocket 变量
    const ws = useRef(null); // 使用 useRef 保存 ws 引用
    const heartbeatInterval = useRef(null);
    const isRenGong = useRef(false);
    const bot_id = getUrlParam('bot_id') ? getUrlParam('bot_id') : config.appId;

    const [receivedData, setReceivedData] = useState<any>(); //发送消息时需要存下的信息

    const conversationId = useRef('');
    const hasStopResponded = useRef(false);
    const [isResponding, setIsResponding] = useState(false);
    const isRespondingRef = useRef(false);

    const taskIdRef = useRef('');
    const [chatList, setChatList] = useState<ChatItem[]>(prevChatList || []);
    const chatListRef = useRef<ChatItem[]>(prevChatList || []);

    const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);
    const conversationMessagesAbortControllerRef = useRef<AbortController | null>(null);
    const suggestedQuestionsAbortControllerRef = useRef<AbortController | null>(null);

    const checkPromptVariables = useCheckPromptVariables();

    // 新增用于管理定时器的状态
    const [timer, setTimer] = useState(300); // 初始时间为 5 分钟（300 秒）
    const [isTimerRunning, setIsTimerRunning] = useState(true); // 定时器是否正在运行

    useEffect(() => {
        setAutoFreeze(false);
        return () => {
            setAutoFreeze(true);
        };
    }, []);

    const handleUpdateChatList = useCallback((newChatList: ChatItem[]) => {
        setChatList(newChatList);
        chatListRef.current = newChatList;
    }, []);

    const handleResponding = useCallback((isResponding: boolean) => {
        setIsResponding(isResponding);
        isRespondingRef.current = isResponding;
    }, []);

    const getIntroduction = useCallback(
        (str: string) => {
            // 使用可选链和空值合并来简化代码，避免不必要的重新计算
            const variables = promptVariablesConfig?.promptVariables ?? [];
            const inputs = promptVariablesConfig?.inputs ?? {};
            return replaceStringWithValues(str, variables, inputs);
        },
        [] // 移除依赖项，因为 promptVariablesConfig 的变化不应该触发重新创建函数
    );
    useEffect(() => {
        if (config?.opening_statement) {
            handleUpdateChatList(
                produce(chatListRef.current, (draft) => {
                    const index = draft.findIndex((item) => item.isOpeningStatement);
                    if (index > -1) {
                        draft[index] = {
                            ...draft[index],
                            content: getIntroduction(config.opening_statement),
                            suggestedQuestions: config.suggested_questions,
                        };
                    } else {
                        draft.unshift({
                            id: `${Date.now()}`,
                            content: getIntroduction(config.opening_statement),
                            isAnswer: true,
                            isOpeningStatement: true,
                            suggestedQuestions: config.suggested_questions,
                        });
                    }
                })
            );
        }
    }, [config?.opening_statement, getIntroduction, config?.suggested_questions, handleUpdateChatList]);

    const handleStop = useCallback(() => {
        hasStopResponded.current = true;
        handleResponding(false);
        if (stopChat && taskIdRef.current) {
            stopChat(taskIdRef.current);
            // 优化：添加额外的取消请求
            // fetch(`/chat/cancel/${taskIdRef.current}`, {
            //     method: 'POST',
            // });
        }
        // 中止消息流的AbortController（终止SSE连接）
        if (conversationMessagesAbortControllerRef.current) {
            conversationMessagesAbortControllerRef.current.abort();
        }
        if (suggestedQuestionsAbortControllerRef.current) {
            suggestedQuestionsAbortControllerRef.current.abort();
        }
    }, [stopChat, handleResponding]);

    const handleRestart = useCallback(() => {
        conversationId.current = '';
        taskIdRef.current = '';
        handleStop();
        const newChatList = config?.opening_statement
            ? [
                  {
                      id: `${Date.now()}`,
                      content: config.opening_statement,
                      isAnswer: true,
                      isOpeningStatement: true,
                      suggestedQuestions: config.suggested_questions,
                  },
              ]
            : [];
        handleUpdateChatList(newChatList);
        setSuggestedQuestions([]);
    }, [config, handleStop, handleUpdateChatList]);

    const updateCurrentQA = useCallback(
        ({
            responseItem,
            questionId,
            placeholderAnswerId,
            questionItem,
        }: {
            responseItem: ChatItem;
            questionId: string;
            placeholderAnswerId: string;
            questionItem: ChatItem;
        }) => {
            const newListWithAnswer = produce(
                chatListRef.current.filter((item) => item.id !== responseItem.id && item.id !== placeholderAnswerId),
                (draft) => {
                    if (!draft.find((item) => item.id === questionId)) draft.push({ ...questionItem });

                    draft.push({ ...responseItem });
                }
            );
            handleUpdateChatList(newListWithAnswer);
        },
        [handleUpdateChatList]
    );

    //发送消息
    const handleSend = useCallback(
        async (url: string, data: any, { onGetConversationMessages, onGetSuggestedQuestions, onConversationComplete, isPublicAPI }: SendCallback) => {
            setSuggestedQuestions([]);
            if (isRespondingRef.current) {
                Message.info(t('appDebug.errorMessage.waitForResponse'));
                return false;
            }
            const questionId = `question-${Date.now()}`;
            const questionItem = {
                id: questionId,
                content: data.query,
                isAnswer: false,
                message_files: data.files,
                created_time: Date.now(),
            };

            const newList = [...chatListRef.current, questionItem];
            handleUpdateChatList(newList);
            // if (bodyParams?.files?.length) {
            //     bodyParams.files = bodyParams.files.map((item: VisionFile) => {
            //         if (item.transfer_method === TransferMethod.local_file) {
            //             return {
            //                ...item,
            //                 url: '',
            //             };
            //         }
            //         return item;
            //     });
            // }

            if (isRenGong.current) {
                // 如果已经转人工
                console.log(data.conversation_id, conversationId.current, '对话id');
                const protocolMessage = {
                    event: 'message',
                    data: {
                        message: data.query,
                        bot_id: bot_id,
                        conversation_id: data.conversation_id ? data.conversation_id : conversationId.current,
                    },
                };
                ws.current.send(JSON.stringify(protocolMessage));
                // 发送消息时重置定时器
                console.log('发送消息时重置定时器');
                setTimer(300);
                setIsTimerRunning(true);
                return true;
            } else {
                if (promptVariablesConfig?.inputs && promptVariablesConfig?.promptVariables) {
                    checkPromptVariables(promptVariablesConfig);
                }
                const placeholderAnswerId = `answer-placeholder-${Date.now()}`;
                const placeholderAnswerItem = {
                    id: placeholderAnswerId,
                    content: '',
                    isAnswer: true,
                };
                const newList = [...chatListRef.current, placeholderAnswerItem];
                handleUpdateChatList(newList);
                // answer
                const responseItem: ChatItem = {
                    id: placeholderAnswerId,
                    conversation_id: conversationId.current,
                    content: '',
                    reasoning_content: '',
                    // agent_thoughts: [],
                    // message_files: [],
                    isAnswer: true,
                };

                handleResponding(true);
                hasStopResponded.current = false;

                const accessToken = data?.access_token;
                delete data.access_token;
                const headers = new AxiosHeaders();
                headers.set('Authorization', accessToken);

                const bodyParams = {
                    response_mode: 'streaming',
                    conversation_id: conversationId.current,
                    ...data,
                };

                let isAgentMode = false;
                let hasSetResponseId = false;
                //接收消息
                ssePost(
                    url,
                    {
                        body: bodyParams,
                        headers,
                    },
                    {
                        isPublicAPI,
                        onData: (
                            message: string,
                            isFirstMessage: boolean,
                            { conversationId: newConversationId, messageId, taskId, reasoning_content }: any
                        ) => {
                            // 如果已停止，直接忽略新的消息
                            if (hasStopResponded.current) {
                                return;
                            }
                            if (!isAgentMode) {
                                responseItem.content = responseItem.content + message;
                                responseItem.reasoning_content = responseItem.reasoning_content + reasoning_content;
                            } else {
                                // const lastThought = responseItem.agent_thoughts?.[responseItem.agent_thoughts?.length - 1];
                                // if (lastThought) lastThought.thought = lastThought.thought + message; // need immer setAutoFreeze
                            }

                            if (messageId && !hasSetResponseId) {
                                responseItem.id = messageId;
                                hasSetResponseId = true;
                            }

                            if (isFirstMessage && newConversationId) conversationId.current = newConversationId;

                            taskIdRef.current = taskId;
                            if (messageId) {
                                responseItem.id = messageId;
                                if (!responseItem.conversation_id) {
                                    responseItem.conversation_id = newConversationId;
                                }
                            }
                            if (message === 'human_agent') {
                                responseItem.content = '正在转人工..';
                                let params = {
                                    bot_id: bot_id,
                                    conversation_id: conversationId.current,
                                };
                                agentUserRoute(params)
                                    .then((res) => {
                                        isRenGong.current = true;
                                        responseItem.content = '转人工成功';
                                        handleResponding(false);
                                        updateCurrentQA({
                                            responseItem,
                                            questionId,
                                            placeholderAnswerId,
                                            questionItem,
                                        });
                                        initWebSocket();
                                    })
                                    .catch((res) => {
                                        responseItem.content = res.message;
                                        updateCurrentQA({
                                            responseItem,
                                            questionId,
                                            placeholderAnswerId,
                                            questionItem,
                                        });
                                        return false;
                                    });
                            }
                            updateCurrentQA({
                                responseItem,
                                questionId,
                                placeholderAnswerId,
                                questionItem,
                            });
                            // 收到消息时重置定时器
                            console.log('收到消息时重置定时器');
                            setTimer(300);
                            setIsTimerRunning(true);
                        },
                        async onCompleted(hasError?: boolean) {
                            // 如果已停止，直接忽略完成事件
                            if (hasStopResponded.current) {
                                return;
                            }

                            handleResponding(false);

                            if (hasError) return;

                            if (onConversationComplete) onConversationComplete(conversationId.current);

                            if (conversationId.current && !hasStopResponded.current && onGetConversationMessages) {
                                const { data }: any = await onGetConversationMessages(
                                    conversationId.current,
                                    (newAbortController) => (conversationMessagesAbortControllerRef.current = newAbortController)
                                );
                                const newResponseItem = data.find((item: any) => item.id === responseItem.id);
                                if (!newResponseItem) return;

                                const newChatList = produce(chatListRef.current, (draft) => {
                                    const index = draft.findIndex((item) => item.id === responseItem.id);
                                    if (index !== -1) {
                                        const question = draft[index - 1];
                                        draft[index - 1] = {
                                            ...question,
                                        };
                                        draft[index] = {
                                            ...draft[index],
                                            content: newResponseItem.answer,
                                            log: [
                                                ...newResponseItem.message,
                                                ...(newResponseItem.message[newResponseItem.message.length - 1].role !== 'assistant'
                                                    ? [
                                                          {
                                                              role: 'assistant',
                                                              text: newResponseItem.answer,
                                                              files:
                                                                  newResponseItem.message_files?.filter(
                                                                      (file: any) => file.belongs_to === 'assistant'
                                                                  ) || [],
                                                          },
                                                      ]
                                                    : []),
                                            ],
                                            more: {
                                                time: formatLocaleTime(newResponseItem.created_at, 'hh:mm A'),
                                                tokens: newResponseItem.answer_tokens + newResponseItem.message_tokens,
                                                latency: newResponseItem.provider_response_latency.toFixed(2),
                                            },
                                            // for agent log
                                            conversationId: conversationId.current,
                                            input: {
                                                inputs: newResponseItem.inputs,
                                                query: newResponseItem.query,
                                            },
                                        };
                                    }
                                });
                                handleUpdateChatList(newChatList);
                            }
                            if (config?.suggested_questions_after_answer?.enabled && !hasStopResponded.current && onGetSuggestedQuestions) {
                                try {
                                    if (!conversationId.current) return;
                                    const { questions = [] } = await onGetSuggestedQuestions(
                                        // responseItem.id,
                                        conversationId.current, // 暂时使用conversationId，后续有需要再使用 responseItem.id (messageId)
                                        (newAbortController) => (suggestedQuestionsAbortControllerRef.current = newAbortController)
                                    );
                                    setSuggestedQuestions(questions);
                                } catch (e) {
                                    setSuggestedQuestions([]);
                                }
                            }
                        },
                        onThought(thought) {
                            isAgentMode = true;
                            const response = responseItem as any;
                            if (thought.message_id && !hasSetResponseId) response.id = thought.message_id;
                            if (response.agent_thoughts.length === 0) {
                                response.agent_thoughts.push(thought);
                            } else {
                                // const lastThought = response.agent_thoughts[response.agent_thoughts.length - 1];
                                // // thought changed but still the same thought, so update.
                                // if (lastThought.id === thought.id) {
                                //     thought.thought = lastThought.thought;
                                //     thought.message_files = lastThought.message_files;
                                //     responseItem.agent_thoughts![response.agent_thoughts.length - 1] = thought;
                                // } else {
                                //     responseItem.agent_thoughts!.push(thought);
                                // }
                            }
                            updateCurrentQA({
                                responseItem,
                                questionId,
                                placeholderAnswerId,
                                questionItem,
                            });
                        },
                        onMessageEnd: (messageEnd) => {
                            if (messageEnd.metadata?.annotation_reply) {
                                responseItem.id = messageEnd.id;
                                // responseItem.annotation = {
                                //     id: messageEnd.metadata.annotation_reply.id,
                                //     authorName: messageEnd.metadata.annotation_reply.account.name,
                                // };
                                const baseState = chatListRef.current.filter(
                                    (item) => item.id !== responseItem.id && item.id !== placeholderAnswerId
                                );
                                const newListWithAnswer = produce(baseState, (draft) => {
                                    if (!draft.find((item) => item.id === questionId)) draft.push({ ...questionItem });

                                    draft.push({
                                        ...responseItem,
                                    });
                                });
                                handleUpdateChatList(newListWithAnswer);
                                return;
                            }
                            responseItem.citation = messageEnd.metadata?.retriever_resources || [];

                            const newListWithAnswer = produce(
                                chatListRef.current.filter((item) => item.id !== responseItem.id && item.id !== placeholderAnswerId),
                                (draft) => {
                                    if (!draft.find((item) => item.id === questionId)) draft.push({ ...questionItem });

                                    draft.push({ ...responseItem });
                                }
                            );
                            handleUpdateChatList(newListWithAnswer);
                        },
                        onMessageReplace: (messageReplace) => {
                            responseItem.content = messageReplace.answer;
                        },
                        onError() {
                            handleResponding(false);
                            const newChatList = produce(chatListRef.current, (draft) => {
                                draft.splice(
                                    draft.findIndex((item) => item.id === placeholderAnswerId),
                                    1
                                );
                            });
                            handleUpdateChatList(newChatList);
                        },
                    }
                );
                // 处理普通响应情况
                return true;
            }
        },
        [t, handleResponding, handleUpdateChatList]
    );

    const initWebSocket = () => {
        const domain = window.location.hostname;
        const jwtToken = localStorage.getItem('user_token');
        const wssUrl = `wss://${domain}${process.env.NEXT_PUBLIC_API_BASE_URL}/human_agent/user_event`;

        if (!ws.current) {
            // 建立 WebSocket 连接
            ws.current = new WebSocket(wssUrl);

            // 监听 WebSocket 连接打开事件
            ws.current.onopen = function (event) {
                const message = {
                    event: 'params',
                    data: {
                        reqid: '',
                        jwt: jwtToken,
                        bot_id: bot_id,
                    },
                };
                ws.current.send(JSON.stringify(message));

                // 启动心跳定时器
                heartbeatInterval.current = setInterval(() => {
                    const heartbeatMessage = {
                        event: 'heartbeat',
                        data: {
                            bot_id: bot_id,
                        },
                    };
                    if (ws.current.readyState === WebSocket.OPEN) {
                        ws.current.send(JSON.stringify(heartbeatMessage));
                    }
                }, 30000); // 每 30 秒发送一次心跳消息
            };
            // 监听 WebSocket 接收到消息事件
            ws.current.onmessage = (event) => {
                try {
                    const messageObj = JSON.parse(event.data);
                    if (messageObj.event !== 'heartbeat') {
                        const placeholderAnswerId = `answer-placeholder-${Date.now()}`;
                        const placeholderAnswerItem = {
                            id: placeholderAnswerId,
                            content: '',
                            isAnswer: true,
                        };
                        const { end_user_id, message, conversation_id, created_time, message_id } = messageObj.data;
                        const responseItem: ChatItem = {
                            id: message_id ? message_id : placeholderAnswerId,
                            content: '',
                            reasoning_content: '',
                            // agent_thoughts: [],
                            // message_files: [],
                            isAnswer: true,
                            created_time: created_time,
                        };

                        responseItem.content = message;
                        if (messageObj.event == 'stop_conversation') {
                            responseItem.content = '坐席断开链接';
                            if (ws.current) {
                                ws.current.close();
                                ws.current = null;
                                isRenGong.current = false;
                                console.log('关闭 WebSocket 连接');
                                if (heartbeatInterval.current) {
                                    clearInterval(heartbeatInterval.current);
                                    heartbeatInterval.current = null;
                                }
                            }
                        }
                        const newList = [...chatListRef.current, responseItem];
                        handleResponding(false);
                        handleUpdateChatList(newList);
                        // 收到消息时重置定时器
                        console.log('收到消息时重置定时器');
                        setTimer(300);
                        setIsTimerRunning(true);
                        return true;
                    }
                } catch (error) {
                    console.error('解析接收到的消息时出错:', error);
                }
            };
            // 监听 WebSocket 连接关闭事件
            ws.current.onclose = () => {
                console.log('WebSocket 连接已关闭');
                // 清除心跳定时器
                if (heartbeatInterval.current) {
                    clearInterval(heartbeatInterval.current);
                }
            };

            // 监听 WebSocket 错误事件
            ws.current.onerror = (error) => {
                console.error('WebSocket 发生错误:', error);
                // 清除心跳定时器
                if (heartbeatInterval.current) {
                    clearInterval(heartbeatInterval.current);
                }
            };
        } else {
            // work 为 false 时关闭 WebSocket 连接
            if (ws.current) {
                ws.current.close();
                ws.current = null;
                isRenGong.current = false;
                console.log('关闭 WebSocket 连接');
                if (heartbeatInterval.current) {
                    clearInterval(heartbeatInterval.current);
                    heartbeatInterval.current = null;
                }
            }
        }
    };

    // 定时器逻辑
    useEffect(() => {
        let interval;
        if (isTimerRunning && timer > 0) {
            interval = setInterval(() => {
                setTimer((prevTimer) => prevTimer - 1);
            }, 1000);
        } else if (timer === 0) {
            // 定时器归零，断开 WebSocket 连接
            if (ws.current) {
                // const protocolMessage = {
                //     event: 'stop_conversation',
                //     data: {
                //         user_id: '',
                //         conversation_id: conversationId.current,
                //     },
                // };
                // ws.current.send(JSON.stringify(protocolMessage));
                ws.current.close();
                ws.current = null;
                isRenGong.current = false;
                console.log('因 5 分钟无消息交互，关闭 WebSocket 连接');
                const placeholderAnswerId = `answer-placeholder-${Date.now()}`;
                const responseItem: ChatItem = {
                    id: placeholderAnswerId,
                    content: '人工连接已断开',
                    reasoning_content: '',
                    // agent_thoughts: [],
                    // message_files: [],
                    isAnswer: true,
                    created_time: '',
                };
                const newList = [...chatListRef.current, responseItem];
                handleUpdateChatList(newList);
                if (heartbeatInterval.current) {
                    clearInterval(heartbeatInterval.current);
                    heartbeatInterval.current = null;
                }
            }
            setIsTimerRunning(false);
        }
        return () => clearInterval(interval);
    }, [isTimerRunning, timer]);
    // 页面刷新时检查用户连接状态
    useEffect(() => {
        const checkConnection = async () => {
            try {
                const res: any = await checkUserStatus({ bot_id: bot_id }); // 调用接口检查用户连接状态
                if (res.is_routed) {
                    isRenGong.current = true;
                    handleResponding(false);
                    initWebSocket(); // 重新建立 WebSocket 连接
                }
            } catch (error) {
                console.error('检查用户连接状态时出错:', error);
            }
        };

        checkConnection();
    }, []);
    return {
        chatList,
        setChatList,
        chatListRef,
        suggestedQuestions,
        isResponding,
        isRespondingRef,
        handleSend,
        handleRestart,
        handleStop,
        handleUpdateChatList,
    };
};
