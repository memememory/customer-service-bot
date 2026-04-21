// 进线用护列表
'use client';

import FilterChannel from './FilterChannel';
import FilterTime from './FilterTime';
import ChatItem from '../ChatItem';
import { useState, useEffect, useRef, useContext } from 'react';
import { ChatDataContext } from '../ChatWrapper';

const ChatList = () => {
    const { selectedId, setSelectedId, chatData, stopConversation } = useContext(ChatDataContext);
    const messageList = selectedId !== null ? chatData.find((item) => item.user_id + '&' + item.bot_id === selectedId)?.messageList : [];
    // const lastMsg = messageList && messageList.length > 0 ? messageList[messageList.length - 1] : {}; // 最新一条消息
    const handleClick = (item) => {
        setSelectedId(item.user_id + '&' + item.bot_id);
    };
    // 停止用户聊天
    const handleStop = (item) => {
        stopConversation(item);
    };
    return (
        <div className="flex-1 mt-4 mb-2 overflow-y-auto">
            {/* <div className="flex items-center justify-between h-7 mb-1">
                <FilterChannel />
                <FilterTime />
            </div> */}
            <div className="grow  flex-1">
                {chatData.map((item, index) => (
                    <ChatItem
                        key={item.user_id + '&' + item.bot_id}
                        item={item}
                        active={item.user_id + '&' + item.bot_id === selectedId}
                        exit={item.message_type === 'user_exit'}
                        name={item.user_name ? item.user_name : item.user_id}
                        unread={1}
                        waitTime={item.waitTime}
                        closed={item.closed}
                        onClick={() => handleClick(item)}
                        onStop={() => handleStop(item)}
                    />
                ))}
            </div>
        </div>
    );
};

export default ChatList;
