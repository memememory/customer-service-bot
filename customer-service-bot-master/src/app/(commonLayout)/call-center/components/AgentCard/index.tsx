'use client';

import { Button } from '@arco-design/web-react';
import { useTranslation } from 'react-i18next';
import type { HumanAgentUserInfo } from '@/types/callCenter';

interface ChatMessage {
    id: string;
    content: string;
    role: 'user' | 'agent';
    timestamp?: string;
}

interface AgentCardProps {
    agentInfo: HumanAgentUserInfo;
    messages: ChatMessage[];
    onIntervene: (botId: string, conversationId?: string) => void;
    onListen: (botId: string) => void;
    onHangup: (botId: string) => void;
}

const AgentCard = ({ agentInfo, messages, onIntervene, onListen, onHangup }: AgentCardProps) => {
    const { t } = useTranslation();

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4 flex flex-col h-[360px]">
            {/* 头部 */}
            <div className="flex items-center gap-2 mb-3">
                <span className="font-semibold text-sm">{agentInfo.bot_name || 'Agent'}</span>
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                <span className="text-xs text-gray-500">{agentInfo.user_name}</span>
            </div>

            {/* 聊天气泡区域 */}
            <div className="flex-1 overflow-y-auto space-y-2 mb-3">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'agent' ? 'justify-end' : 'justify-start'}`}>
                        <div
                            className={`max-w-[80%] px-3 py-2 rounded-lg text-sm ${
                                msg.role === 'agent' ? 'bg-primary-50 text-gray-800' : 'bg-gray-100 text-gray-800'
                            }`}
                        >
                            {msg.content}
                        </div>
                    </div>
                ))}
            </div>

            {/* 底部操作按钮 */}
            <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                <Button type="primary" size="small" onClick={() => onIntervene(agentInfo.bot_id)}>
                    {t('callCenter.humanCruise.intervene')}
                </Button>
                <Button size="small" onClick={() => onListen(agentInfo.bot_id)}>
                    {t('callCenter.humanCruise.listen')}
                </Button>
                <Button size="small" status="danger" onClick={() => onHangup(agentInfo.bot_id)}>
                    {t('callCenter.humanCruise.hangup')}
                </Button>
            </div>
        </div>
    );
};

export default AgentCard;
