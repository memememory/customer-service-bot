import type { HumanAgentUserInfo, CreateCallTaskParams, FilterCallRecordParams } from '@/types/callCenter';

/**
 * 计算任务执行进度
 * @returns 格式化字符串 如 "37/59(63%)"
 */
export function formatTaskProgress(successCount: number, totalCount: number): string {
    if (totalCount <= 0) return '0/0(0%)';
    const percentage = Math.round((successCount / totalCount) * 100);
    return `${successCount}/${totalCount}(${percentage}%)`;
}

/** 排序列名 */
export type SortColumn = 'call_duration' | 'call_start_time' | 'recall_reservation_time' | 'phone_number';

/** 排序状态 */
export type SortState = Record<SortColumn, -1 | 0 | 1>;

/**
 * 更新排序状态（单列互斥）
 * 点击同一列切换方向：0 → 1 → -1 → 0
 * 点击不同列：其他列归零，新列设为 1
 */
export function updateSortState(current: SortState, column: SortColumn): SortState {
    const reset: SortState = {
        call_duration: 0,
        call_start_time: 0,
        recall_reservation_time: 0,
        phone_number: 0,
    };
    const currentVal = current[column];
    let nextVal: -1 | 0 | 1;
    if (currentVal === 0) nextVal = 1;
    else if (currentVal === 1) nextVal = -1;
    else nextVal = 0;
    return { ...reset, [column]: nextVal };
}

/**
 * 将排序状态转换为 API 请求参数
 */
export function sortStateToParams(state: SortState): Partial<FilterCallRecordParams> {
    return {
        call_duration_sort: state.call_duration,
        call_start_time_sort: state.call_start_time,
        recall_reservation_time_sort: state.recall_reservation_time,
        phone_number_sort: state.phone_number,
    };
}

/**
 * 在线坐席按 bot_id 分组
 */
export function groupAgentsByBot(agents: HumanAgentUserInfo[]): Record<string, HumanAgentUserInfo[]> {
    const groups: Record<string, HumanAgentUserInfo[]> = {};
    for (const agent of agents) {
        if (!groups[agent.bot_id]) {
            groups[agent.bot_id] = [];
        }
        groups[agent.bot_id].push(agent);
    }
    return groups;
}

/**
 * 合并多步骤表单数据
 * 将第一步和第二步的表单数据合并为完整的创建参数
 */
export function mergeFormSteps(
    step1: Partial<CreateCallTaskParams>,
    step2: Partial<CreateCallTaskParams>
): Partial<CreateCallTaskParams> {
    return { ...step1, ...step2 };
}
