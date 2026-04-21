'use client';
import { useState, useCallback } from 'react';
import { produce } from 'immer';
import { useMount } from 'ahooks';
import ConfigMcp from '@/app/components/App/Configuration/ConfigMcp';
import ConfigChat from '@/app/components/App/Configuration/ConfigChat';
import ConfigDataset from '@/app/components/App/Configuration/ConfigDatasetAudio';
import { ModelConfig, VoiceChatConfig } from '@/types/debug';
import { DatasetInfo } from '@/types/datasets';
import { fetchDatasetList } from '@/services/datasets';

interface PromptProps {
    modelConfig: ModelConfig;
    setModelConfig: (config: ModelConfig) => void;
}

const Tool: React.FC<PromptProps> = ({ modelConfig, setModelConfig }) => {
    const [datasetList, setDatasetList] = useState<DatasetInfo[]>([]);

    const [voiceChatConfig, setVoiceChatConfig] = useState<VoiceChatConfig>(() => {
        // 默认配置模板
        const defaultConfig: VoiceChatConfig = {
            bg_noise: { enabled: false, mix_ratio: null },
            open_words: { enabled: false, say_words: [], wait_time_since_connected: null },
            farewell: { enabled: false, texts: [] },
            silence_ask: {
                enabled: false,
                wait_time_since_last_words: null,
                max_ask_times: null,
            },
            gap_words: { enabled: false, max_gap_time: null },
            interrupt: {
                farewell_interrupt: false,
                open_words_interrupt: false,
                other_interrupt: false,
            },
            conversation_max_minutes: null,
        };

        // 仅在初始化时合并传入的配置
        if (!modelConfig.voice_chat_config) {
            return defaultConfig;
        }

        // 合并原始配置和默认配置，确保结构完整
        return (Object.keys(defaultConfig) as (keyof VoiceChatConfig)[]).reduce((acc, key) => {
            acc[key] = modelConfig.voice_chat_config[key] === null ? defaultConfig[key] : (modelConfig.voice_chat_config[key] as any);
            return acc;
        }, {} as VoiceChatConfig);
    });

    // 统一更新modelConfig的工具函数
    const updateModelConfig = useCallback(
        (updater: (draft: ModelConfig) => void) => {
            setModelConfig(produce(modelConfig, updater));
        },
        [modelConfig, setModelConfig]
    );

    // 更新 MCP 工具配置
    const setToolsConfig = useCallback(
        (toolsConfig) => {
            updateModelConfig((draft) => {
                draft.tools_config.mcp_servers = toolsConfig;
            });
        },
        [updateModelConfig]
    );

    // 更新聊天配置
    const setChatConfig = useCallback(
        (chatConfig) => {
            updateModelConfig((draft) => {
                draft.voice_chat_config = {
                    ...draft.voice_chat_config,
                    ...chatConfig,
                    bg_noise: draft.voice_chat_config.bg_noise,
                };
            });
        },
        [updateModelConfig]
    );

    // 更新知识库配置
    const setDataset = useCallback(
        (datasetList) => {
            const data = datasetList.map((item) => ({
                id: item.id,
                enabled: true,
            }));
            updateModelConfig((draft) => {
                draft.dataset_configs.datasets = data;
            });
            setDatasetList(datasetList);
        },
        [updateModelConfig, setDatasetList]
    );

    useMount(async () => {
        const { dataset_configs } = modelConfig;
        const initialDatasets = dataset_configs?.datasets || [];

        if (initialDatasets.length > 0) {
            try {
                const groupId = localStorage.getItem('group_id');
                const teamId = localStorage.getItem('team_id');
                const { list: datasetsWithDetail } = await fetchDatasetList({
                    group_id: groupId,
                    team_id: teamId,
                    offset: 0,
                    limit: initialDatasets.length,
                    ids: initialDatasets.map((item) => item.id),
                });
                setDataset(datasetsWithDetail);
            } catch (error) {
                console.error('Failed to fetch dataset details:', error);
            }
        }
    });

    return (
        <div className="bg-white h-full p-4 pt-0 rounded-xl flex flex-col overflow-y-auto">
            <ConfigMcp source={'audio'} mcpServers={modelConfig.tools_config?.mcp_servers || []} setToolsConfig={setToolsConfig} />
            <ConfigDataset datasetList={datasetList} setDataset={setDataset} />
            <ConfigChat chatConfig={voiceChatConfig} setChatConfig={setChatConfig} />
        </div>
    );
};

export default Tool;
