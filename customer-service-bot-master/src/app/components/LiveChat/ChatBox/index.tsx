//聊天框，中间部分
'use client';
import { useState, useEffect, useRef, useContext } from 'react';
import { useAppContext } from '@/context/AppContext';
import Header from './Header';
// import MessageList from '../MessageList';
import Editor from '../Editor';
import Message from './message';
import { ChatDataContext } from '../ChatWrapper';
import { agentChatHistory } from '@/services/user';
const ChatBox = ({ messagesRef }) => {
    const { userInfo } = useAppContext();
    const { chatData, selectedId, addHistory } = useContext(ChatDataContext);
    const [messageList, setMessageList] = useState([]);
    const onLineInfo = selectedId !== null ? chatData.find((item) => item.user_id + '&' + item.bot_id === selectedId) : null;
    const chatListRef = useRef(null);

    useEffect(() => {
        if (selectedId) {
            setMessageList([]);
            const newMessageList = chatData.find((item) => item.user_id + '&' + item.bot_id === selectedId)?.messageList || [];
            setMessageList(newMessageList);
        } else {
            setMessageList([]); // 当没有选中用户时，清空消息列表
        }
    }, [selectedId, chatData]);

    const getHistory = () => {
        if (onLineInfo) {
            let data = {
                bot_id: onLineInfo.bot_id,
                user_id: onLineInfo.user_id,
                limit: 10,
                offset: onLineInfo.offset ? onLineInfo.offset : 0,
            };
            agentChatHistory(data).then((res) => {
                if (res.list.length > 0) {
                    let offset = 0;
                    if (onLineInfo.offset) {
                        offset = onLineInfo.offset + res.list.length; // 更新 offset
                    } else {
                        offset = res.list.length;
                    }
                    addHistory(res.list, onLineInfo.user_id, onLineInfo.user_name, offset);
                }
            });
        }
    };

    return (
        <div className="flex flex-col w-full h-full">
            {onLineInfo ? (
                <Header name={onLineInfo.user_name ? onLineInfo.user_name : onLineInfo.user_id} email={onLineInfo?.user_id} />
            ) : (
                <div className=" h-[66px]  border-b border-gray-200"></div>
            )}
            <div className="grow flex flex-col h-[calc(100%-66px)]">
                {onLineInfo && (
                    <div className="pt-1 cursor-pointer text-center text-gray-400 text-xs" onClick={getHistory}>
                        获取历史聊天
                    </div>
                )}
                <div className="grow flex flex-col gap-y-4 pt-4 px-12 overflow-y-auto" ref={messagesRef}>
                    {messageList &&
                        messageList.map((message) => {
                            if (message.role === 'assistant') {
                                return <Message key={message.id + 'assistant'} message={message} role={message.role} />;
                            } else {
                                return <Message key={message.id} message={message} role={message.role} />;
                            }
                        })}
                </div>
                <Editor />
            </div>
        </div>
    );
};

export default ChatBox;
