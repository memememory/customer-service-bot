'use client';
import SidebarPanel from '../SidebarPanel';
import ChatBox from '../ChatBox';
import InfoPanel from '../InfoPanel';
import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Input, Message, Radio, Button } from '@arco-design/web-react';
import { agentInfo, humanAgentList, agentDel, agentChangestatus } from '@/services/user';
import { formatLocaleTime } from '@/utils/dayjs';
interface ChatContextValue {
    userInfo: any;
    work: boolean;
    setWork: (newData: any) => void;
    chatData: any;
    setChatData: (newData: any) => void;
    selectedId: any;
    setSelectedId: (newData) => void;
    addMessageToChat: (conversation_id: string, bot_id: string, user_id: string, content: string) => void;
    addHistory: (newData: any, user_id: string, user_name: string, offset: number) => void;
    stopConversation: (newData: any) => void;
}
const ChatDataContext = createContext<ChatContextValue | undefined>(undefined);

export { ChatDataContext };

export default function ChatWrapper() {
    const [userInfo, setUserInfo] = useState([]);
    const [work, setWork] = useState(false); //是否在线
    const [chatData, setChatData] = useState([]); //用户列表
    const [selectedId, setSelectedId] = useState(null); //当前选中用户
    // 声明全局的 WebSocket 变量
    const ws = useRef(null); // 使用 useRef 保存 ws 引用
    let heartbeatInterval = useRef(null);
    const chatMessagesRef = useRef<HTMLDivElement>(null);
    const getAgentInfo = () => {
        agentInfo().then((res) => {
            setUserInfo(res.list);
        });
    };
    useEffect(() => {
        getAgentInfo();
        getList();
    }, []);
    const getList = () => {
        humanAgentList().then((res) => {
            const newList = res.list.map((item: any) => {
                return {
                    ...item,
                    conversation_id: item.conversation_id || '',
                    messageList: [],
                    user_name: item.user_name || item.user_id,
                };
            });
            setChatData(newList);
        });
    };
    function getDate() {
        const dateObject = new Date();
        const hours = dateObject.getHours().toString().padStart(2, '0');
        const minutes = dateObject.getMinutes().toString().padStart(2, '0');
        const seconds = dateObject.getSeconds().toString().padStart(2, '0');

        let data = `${hours}:${minutes}:${seconds}`;
        return data;
    }
    useEffect(() => {
        initWebSocket();
        if (work) {
            getList();
        }
    }, [work]);

    const initWebSocket = () => {
        const domain = window.location.hostname;
        const jwtToken = localStorage.getItem('user_token');
        const wssUrl = `wss://${domain}${process.env.NEXT_PUBLIC_API_BASE_URL}/human_agent/agent_event`;
        const bot_id = userInfo[0]?.bot_id;
        // 如果 ws 已经存在且处于打开状态，不重新建立连接

        if (work) {
            if (ws.current) {
                return false;
            }
            // 建立 WebSocket 连接
            ws.current = new WebSocket(wssUrl);
            // 监听 WebSocket 连接打开事件
            ws.current.onopen = function (event) {
                const message = {
                    event: 'params',
                    data: {
                        reqid: '',
                        jwt: jwtToken,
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
                        setChatData((prevChatData) => {
                            let obj = recivedMessage(prevChatData, event.data, messageObj.event);
                            return obj;
                        });
                        // 接收到消息时也滚动到底部
                        requestAnimationFrame(() => {
                            if (chatMessagesRef.current) {
                                chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
                            }
                        });
                    }
                } catch (error) {
                    console.error('解析接收到的消息时出错:', error);
                }
            };

            // 监听 WebSocket 连接关闭事件
            ws.current.onclose = () => {
                console.log('WebSocket 连接已关闭');
                setWork(false);
                // 清除心跳定时器
                if (heartbeatInterval.current) {
                    clearInterval(heartbeatInterval.current);
                }
            };

            // 监听 WebSocket 错误事件
            ws.current.onerror = (error) => {
                console.error('WebSocket 发生错误:', error);
                setWork(false);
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
                console.log('关闭 WebSocket 连接');
                if (heartbeatInterval.current) {
                    clearInterval(heartbeatInterval.current);
                    heartbeatInterval.current = null;
                }
            }
        }
    };
    // 发送新消息
    const addMessageToChat = (conversation_id: string, bot_id: string, user_id: string, content: string) => {
        // 发送消息
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
            const protocolMessage = {
                event: 'message',
                data: {
                    message: content,
                    group_id: userInfo[0]?.group_id,
                    team_id: userInfo[0]?.team_id,
                    bot_id: bot_id,
                    end_user_id: user_id, // 用户id
                    conversation_id: conversation_id,
                },
            };
            ws.current.send(JSON.stringify(protocolMessage));
            // 根据 user_id匹配
            const existingChatIndex = chatData.findIndex((chat) => chat.user_id == user_id && chat.bot_id == bot_id);
            if (existingChatIndex !== -1) {
                const newChatData = [...chatData];
                newChatData[existingChatIndex].conversation_id = conversation_id;
                newChatData[existingChatIndex].messageList.push({
                    id: new Date(),
                    content: content,
                    user_name: userInfo[0]?.user_name,
                    user_id: userInfo[0]?.user_id,
                    role: 'agent',
                    created_time: new Date(),
                    message_id: new Date(),
                });
                setChatData((prevChatData) => {
                    return newChatData;
                });
                // 发送消息后滚动到底部
                requestAnimationFrame(() => {
                    if (chatMessagesRef.current) {
                        chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
                    }
                });
            }
        } else {
            Message.error('请先在线');
        }
    };
    // 接受消息
    const recivedMessage = (prevChatData, data: string, event) => {
        const messageObj = JSON.parse(data);
        const { end_user_id, message, conversation_id, end_user_name, bot_id, created_time, bot_name, message_id } = messageObj.data;
        // 根据 user_id匹配
        const existingChatIndex = prevChatData.findIndex((chat) => chat.user_id == end_user_id && chat.bot_id == bot_id);
        if (existingChatIndex !== -1) {
            const newChatData = [...prevChatData];
            newChatData[existingChatIndex].conversation_id = conversation_id;
            newChatData[existingChatIndex].user_name = end_user_name;
            newChatData[existingChatIndex].message_type = event;
            newChatData[existingChatIndex].messageList.push({
                id: message_id ? new Date() : message_id,
                content: event == 'user_enter' ? '新用户进线' : event == 'user_exit' ? '用户退出聊天' : message,
                user_id: end_user_id,
                user_name: end_user_name,
                created_time: created_time,
                message_type: event,
                message_id: message_id,
                role: 'user',
            });
            return newChatData;
        } else {
            // 如果不存在，往 chatData 里插入一条新数据
            const newChat = {
                user_id: end_user_id,
                user_name: end_user_name,
                conversation_id,
                bot_id,
                bot_name,
                created_time: created_time,
                messageList: [
                    {
                        id: message_id ? new Date() : message_id,
                        user_id: end_user_id,
                        user_name: end_user_name,
                        content: event == 'user_enter' ? '新用户进线' : event == 'user_exit' ? '用户退出聊天' : message,
                        created_time: created_time,
                        message_type: event,
                        message_id: message_id,
                        role: 'user',
                    },
                ],
            };
            const updatedChatData = [...prevChatData, newChat];
            return updatedChatData;
        }
    };
    // 添加历史数据
    const addHistory = (list, user_id, user_name, offset) => {
        const updatedList = list.map((item) => ({
            ...item,
            user_id,
            user_name,
        }));
        setChatData((prevChatData) => {
            const targetIndex = prevChatData.findIndex((chat) => chat.user_id + '&' + chat.bot_id === selectedId);
            if (targetIndex !== -1) {
                const newChatData = [...prevChatData];
                const targetMessageList = newChatData[targetIndex].messageList;
                newChatData[targetIndex].messageList = [...updatedList, ...targetMessageList];
                newChatData[targetIndex].offset = offset;
                return newChatData;
            }
            return prevChatData;
        });
    };
    // 终止用户聊天
    const stopConversation = (item) => {
        if (ws.current) {
            // 用户还在线的情况
            const protocolMessage = {
                event: 'stop_conversation',
                data: {
                    user_id: item.user_id,
                    conversation_id: item.conversation_id,
                    bot_id: item.bot_id,
                },
            };
            ws.current.send(JSON.stringify(protocolMessage));
        } else {
        }
        // 从 chatData 中删除该用户的聊天数据
        setChatData((prevChatData) => {
            const newChatData = [];
            for (let i = 0; i < prevChatData.length; i++) {
                const chat = prevChatData[i];
                if (chat.user_id !== item.user_id || chat.bot_id !== item.bot_id) {
                    newChatData.push(chat);
                }
            }
            return newChatData;
        });

        // 如果当前选中的是该用户，将 selectedId 置为 null
        if (selectedId === item.user_id + '&' + item.bot_id) {
            setSelectedId(null);
        }
    };
    return (
        // 提供上下文数据
        <ChatDataContext.Provider
            value={{ userInfo, work, setWork, chatData, setChatData, selectedId, setSelectedId, addMessageToChat, addHistory, stopConversation }}
        >
            <div className="h-full bg-gray-75 p-4">
                <div className="flex h-full rounded-2xl ">
                    <SidebarPanel />
                    <div className="flex-1 flex bg-white rounded-lg border">
                        <ChatBox messagesRef={chatMessagesRef} />
                        <InfoPanel />
                    </div>
                </div>
            </div>
        </ChatDataContext.Provider>
    );
}
