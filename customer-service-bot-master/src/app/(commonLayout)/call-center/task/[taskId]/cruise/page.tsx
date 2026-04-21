'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter, useParams } from 'next/navigation';
import { Button, Select, Message } from '@arco-design/web-react';
import { IconMinus, IconPlus } from '@arco-design/web-react/icon';
import AgentCard from '../../../components/AgentCard';
import { useCallCenterStore } from '@/stores/callCenter';
import { pauseCallTask, terminateCallTask } from '@/services/callCenter';
import { agentUserRoute } from '@/services/user';
import { groupAgentsByBot } from '@/utils/callCenter';
import type { HumanAgentUserInfo } from '@/types/callCenter';

const HumanCruisePage = () => {
    const { t } = useTranslation();
    const router = useRouter();
    const params = useParams();
    const taskId = params.taskId as string;

    const { onlineAgents, agentsLoading, fetchOnlineAgents } = useCallCenterStore();

    const [aiAgentCount, setAiAgentCount] = useState(1);
    const [agentFilter, setAgentFilter] = useState<string | undefined>();

    useEffect(() => {
        fetchOnlineAgents();
    }, [fetchOnlineAgents]);

    const grouped = groupAgentsByBot(onlineAgents);
    const botIds = Object.keys(grouped);
    const filteredBotIds = agentFilter ? botIds.filter((id) => id === agentFilter) : botIds;

    const handleIntervene = async (botId: string, conversationId?: string) => {
        try {
            await agentUserRoute({ bot_id: botId, conversation_id: conversationId });
            Message.success(t('callCenter.common.success'));
        } catch {
            Message.error(t('callCenter.common.error'));
        }
    };

    const handleListen = (botId: string) => {
        // WebSocket integration placeholder
    };

    const handleHangup = (botId: string) => {
        // WebSocket integration placeholder
    };

    const handlePauseTask = async () => {
        try {
            await pauseCallTask({ id: taskId });
            Message.success(t('callCenter.common.success'));
        } catch {
            Message.error(t('callCenter.common.error'));
        }
    };

    const handleRejectTask = async () => {
        try {
            await terminateCallTask({ id: taskId });
            Message.success(t('callCenter.common.success'));
        } catch {
            Message.error(t('callCenter.common.error'));
        }
    };

    // Messages array starts empty (WebSocket integration placeholder)
    const emptyMessages: { id: string; content: string; role: 'user' | 'agent'; timestamp?: string }[] = [];

    return (
        <div className="p-4 h-full overflow-auto bg-gray-50 rounded-lg">
            {/* Top bar */}
            <div className="flex items-center justify-between mb-4">
                <Button type="text" onClick={() => router.back()}>
                    &lt; {t('callCenter.humanCruise.back')}
                </Button>
                <div className="flex items-center gap-3">
                    {/* AI坐席数 counter */}
                    <div className="flex items-center gap-1">
                        <span className="text-sm text-gray-600">{t('callCenter.humanCruise.aiAgentCount')}</span>
                        <Button
                            size="small"
                            icon={<IconMinus />}
                            onClick={() => setAiAgentCount(Math.max(1, aiAgentCount - 1))}
                        />
                        <span className="px-2 text-sm font-semibold">{aiAgentCount}</span>
                        <Button
                            size="small"
                            icon={<IconPlus />}
                            onClick={() => setAiAgentCount(aiAgentCount + 1)}
                        />
                    </div>

                    <Button onClick={() => handleIntervene('')}>
                        {t('callCenter.humanCruise.emergencyIntervene')}
                    </Button>

                    <Select
                        placeholder={t('callCenter.humanCruise.agentFilter')}
                        style={{ width: 180 }}
                        value={agentFilter}
                        onChange={setAgentFilter}
                        allowClear
                    >
                        {botIds.map((id) => (
                            <Select.Option key={id} value={id}>
                                {grouped[id]?.[0]?.bot_name || id}
                            </Select.Option>
                        ))}
                    </Select>

                    <Button onClick={handlePauseTask}>
                        {t('callCenter.humanCruise.pauseTask')}
                    </Button>
                    <Button status="danger" onClick={handleRejectTask}>
                        {t('callCenter.humanCruise.rejectTask')}
                    </Button>
                </div>
            </div>

            {/* Card grid */}
            <div className="grid grid-cols-2 gap-4">
                {filteredBotIds.map((botId) =>
                    grouped[botId].map((agent: HumanAgentUserInfo) => (
                        <AgentCard
                            key={`${agent.bot_id}-${agent.user_id}`}
                            agentInfo={agent}
                            messages={emptyMessages}
                            onIntervene={handleIntervene}
                            onListen={handleListen}
                            onHangup={handleHangup}
                        />
                    )),
                )}
            </div>
        </div>
    );
};

export default HumanCruisePage;
