import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
    getCallTaskList,
    filterCallRecords,
} from '@/services/callCenter';
import { humanAgentList } from '@/services/user';
import type {
    CallTaskInfo,
    CallRecordItem,
    HumanAgentUserInfo,
    TaskStatus,
    CallRecordStatus,
    CallTaskType,
    CreateCallTaskParams,
    FilterCallRecordParams,
} from '@/types/callCenter';

interface TaskFilters {
    keyword?: string;
    status?: TaskStatus;
    botId?: string;
    createdBy?: string;
    strategyId?: string;
}

interface CallCenterState {
    // 策略列表
    strategyList: CallTaskInfo[];
    strategyTotal: number;
    strategyLoading: boolean;
    strategyPage: number;

    // 任务列表
    taskList: CallTaskInfo[];
    taskTotal: number;
    taskLoading: boolean;
    taskPage: number;
    taskFilters: TaskFilters;

    // 任务统计
    taskStats: Record<string, number>;

    // 呼叫记录
    recordList: CallRecordItem[];
    recordTotal: number;
    recordLoading: boolean;
    recordPage: number;
    recordFilters: Partial<FilterCallRecordParams>;
    recordStats: Record<string, number>;

    // 在线坐席
    onlineAgents: HumanAgentUserInfo[];
    agentsByBot: Record<string, HumanAgentUserInfo[]>;
    agentsLoading: boolean;

    // 多步骤表单
    formStep: number;
    formData: Partial<CreateCallTaskParams>;
}

interface CallCenterActions {
    // 策略
    fetchStrategyList: (teamId: string, groupId: string, limit?: number, offset?: number) => Promise<void>;
    setStrategyPage: (page: number) => void;

    // 任务
    fetchTaskList: (teamId: string, groupId: string, limit?: number, offset?: number) => Promise<void>;
    setTaskPage: (page: number) => void;
    setTaskFilters: (filters: Partial<TaskFilters>) => void;

    // 呼叫记录
    fetchRecordList: (params: FilterCallRecordParams) => Promise<void>;
    setRecordPage: (page: number) => void;
    setRecordFilters: (filters: Partial<FilterCallRecordParams>) => void;

    // 在线坐席
    fetchOnlineAgents: () => Promise<void>;

    // 表单
    setFormStep: (step: number) => void;
    setFormData: (data: Partial<CreateCallTaskParams>) => void;
    resetForm: () => void;
}

export const useCallCenterStore = create<CallCenterState & CallCenterActions>()(
    devtools(
        (set) => ({
            // 策略列表初始状态
            strategyList: [],
            strategyTotal: 0,
            strategyLoading: false,
            strategyPage: 1,

            // 任务列表初始状态
            taskList: [],
            taskTotal: 0,
            taskLoading: false,
            taskPage: 1,
            taskFilters: {},

            // 任务统计
            taskStats: {},

            // 呼叫记录初始状态
            recordList: [],
            recordTotal: 0,
            recordLoading: false,
            recordPage: 1,
            recordFilters: {},
            recordStats: {},

            // 在线坐席初始状态
            onlineAgents: [],
            agentsByBot: {},
            agentsLoading: false,

            // 多步骤表单初始状态
            formStep: 0,
            formData: {},

            // === Actions ===

            fetchStrategyList: async (teamId, groupId, limit = 20, offset = 0) => {
                set({ strategyLoading: true });
                try {
                    const res = await getCallTaskList({
                        team_id: teamId,
                        group_id: groupId,
                        call_task_type: 'strategy',
                        limit,
                        offset,
                    });
                    set({
                        strategyList: res.list || [],
                        strategyTotal: res.total || 0,
                        strategyLoading: false,
                    });
                } catch {
                    set({ strategyLoading: false });
                }
            },

            setStrategyPage: (page) => set({ strategyPage: page }),

            fetchTaskList: async (teamId, groupId, limit = 20, offset = 0) => {
                set({ taskLoading: true });
                try {
                    const res = await getCallTaskList({
                        team_id: teamId,
                        group_id: groupId,
                        call_task_type: 'task',
                        limit,
                        offset,
                    });
                    const list = res.list || [];
                    // 计算任务统计
                    const stats: Record<string, number> = { total: list.length };
                    list.forEach((item) => {
                        stats[item.status] = (stats[item.status] || 0) + 1;
                    });
                    set({
                        taskList: list,
                        taskTotal: res.total || 0,
                        taskStats: stats,
                        taskLoading: false,
                    });
                } catch {
                    set({ taskLoading: false });
                }
            },

            setTaskPage: (page) => set({ taskPage: page }),
            setTaskFilters: (filters) =>
                set((state) => ({ taskFilters: { ...state.taskFilters, ...filters } })),

            fetchRecordList: async (params) => {
                set({ recordLoading: true });
                try {
                    const res = await filterCallRecords(params);
                    const list = res.list || [];
                    const stats: Record<string, number> = {};
                    list.forEach((item) => {
                        stats[item.status] = (stats[item.status] || 0) + 1;
                    });
                    set({
                        recordList: list,
                        recordTotal: res.total || 0,
                        recordStats: stats,
                        recordLoading: false,
                    });
                } catch {
                    set({ recordLoading: false });
                }
            },

            setRecordPage: (page) => set({ recordPage: page }),
            setRecordFilters: (filters) =>
                set((state) => ({ recordFilters: { ...state.recordFilters, ...filters }, recordPage: 1 })),

            fetchOnlineAgents: async () => {
                set({ agentsLoading: true });
                try {
                    const res = await humanAgentList();
                    const list = (res as any)?.list || [];
                    const botUsers = (res as any)?.bot_users || {};
                    set({
                        onlineAgents: list,
                        agentsByBot: botUsers,
                        agentsLoading: false,
                    });
                } catch {
                    set({ agentsLoading: false });
                }
            },

            setFormStep: (step) => set({ formStep: step }),
            setFormData: (data) =>
                set((state) => ({ formData: { ...state.formData, ...data } })),
            resetForm: () => set({ formStep: 0, formData: {} }),
        }),
        {
            enabled: process.env.NODE_ENV !== 'development',
            name: 'Call Center Store',
        }
    )
);
