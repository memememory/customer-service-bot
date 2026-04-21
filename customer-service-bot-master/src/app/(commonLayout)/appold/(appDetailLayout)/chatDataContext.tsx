// ChatDataContext.tsx
import React from 'react';

interface ChatContextValue {
    appName: string;
    botId: string;
}

const ChatDataContext = React.createContext<ChatContextValue | null>(null);
export { ChatDataContext };
