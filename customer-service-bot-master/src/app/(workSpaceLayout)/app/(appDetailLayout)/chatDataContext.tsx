// ChatDataContext.tsx
'use client';
import React, { useContext } from 'react';

interface ChatContextValue {
    appName: string;
    botId: string;
    appDetail: any;
    saveApp: any;
    updateAppDetail: (data: any) => void;
    updateSaveApp: (data: any) => void;
}

const ChatDataContext = React.createContext<ChatContextValue | null>(null);
// context组件
export { ChatDataContext };

// context函数， 导出到深层组件使用
export const useChatDataContext = () => useContext(ChatDataContext);

// save app事件类型
export enum SAVE_APP_TYPE {
    SAVE_COMMON = 'SAVE_COMMON', // 普通保存
    SAVE_TIMER = 'SAVE_TIMER', // 定时器自动保存
    PUBLISH = 'PUBLISH'  // 发布功能
}