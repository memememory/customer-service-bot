// ===== 枚举类型 =====

/** 任务状态 */
export type TaskStatus = 'pending' | 'running' | 'paused' | 'completed' | 'failed' | 'partial' | 'terminated';

/** 通话状态 */
export type CallRecordStatus = 'pending' | 'calling' | 'answered' | 'ended' | 'unanswered' | 'voicemail' | 'failed';

/** 任务类型 */
export type TaskType = 'inbound' | 'outbound';

/** 呼叫任务类型 */
export type CallTaskType = 'task' | 'strategy';

/** 优先级 */
export type Priority = 'normal' | 'high';

/** 坐席工作状态 */
export type AgentWorkStatus = 'at_work' | 'at_break';

/** 重呼间隔 */
export type RetryInterval = '15minutes' | '30minutes' | '1hour' | '2hours' | 'nextday';

// ===== 辅助接口 =====

/** 线路配置项 */
export interface LineConfigItem {
    line_id: string;
    line_name: string;
    phone_number: string;
    provider: string;
    quota: number;
}

/** 线路配置 */
export interface LineConfig {
    lines: LineConfigItem[];
}

/** 重呼策略配置 */
export interface RetryConfig {
    first_retry_interval?: RetryInterval;
    second_retry_interval?: RetryInterval;
    third_retry_interval?: RetryInterval;
}

/** 任务配置 */
export interface TaskConfig {
    retry_config?: RetryConfig;
}

/** 时间段 */
export interface TimeSlot {
    date: string;
    start_time: string;
    end_time: string;
}

/** 外呼时间配置 */
export interface OutboundTimeConfig {
    time_slots: TimeSlot[];
    call_time_config?: string;
}

/** 禁呼时间配置 */
export interface ForbiddenTimeConfig {
    time_slots: TimeSlot[];
}

// ===== 核心业务接口 =====

/** 呼叫任务信息 */
export interface CallTaskInfo {
    id: string;
    task_name: string;
    bot_id: string;
    bot_name: string;
    team_id: string;
    group_id: string;
    task_type: TaskType;
    task_type_label: string;
    call_task_type: CallTaskType;
    call_task_type_label: string;
    quality_model_id?: string;
    summary_model_id?: string;
    line_config: LineConfig;
    priority: Priority;
    priority_label: string;
    status: TaskStatus;
    status_label: string;
    total_count: number;
    success_count: number;
    failed_count: number;
    start_time?: string;
    end_time?: string;
    call_date?: string;
    config?: TaskConfig;
    outbound_time_config?: OutboundTimeConfig;
    forbidden_time_config?: ForbiddenTimeConfig;
    task_list_name?: string;
    external_task_list_id?: string;
    created_by: string;
    created_by_name: string;
    created_time: string;
    updated_by?: string;
    updated_time?: string;
}

/** 通话摘要内容 */
export interface SummaryContent {
    human_intervention?: string;
    intervention_reasons?: string[];
    risk_points?: string[];
    can_repay_normally?: string;
    repayment_difficulty_reason?: string;
    promised_monthly_repayment?: string;
    receivable_amount?: string;
    receivable_repayment_period?: string;
    self_answered?: string;
    repayment_willingness?: string;
    plan_application?: string;
    business_status?: string;
    main_business?: string;
    emergency_contact?: string;
    emergency_contact_phone?: string;
    business_address?: string;
    company_business_status?: string;
    company_investment_plan?: string;
    company_debt_situation?: string;
    company_litigation_situation?: string;
    repayment_ability?: string;
    special_situation?: string;
    information_repair?: string;
}

/** 备注项 */
export interface RemarkItem {
    remark: string;
    remark_user: string;
    remark_username: string;
    remark_time: string;
}

/** 通话记录项 */
export interface CallRecordItem {
    id: string;
    task_id: string;
    task_name: string;
    customer_phone: string;
    customer_name: string;
    expect_call_time?: string;
    status: CallRecordStatus;
    fail_reason?: string;
    call_start_time?: string;
    call_end_time?: string;
    call_duration?: number;
    recall_reservation?: string;
    recall_reservation_time?: string;
    summary_content?: SummaryContent;
    human_intervention?: string;
    remarks?: RemarkItem[];
    conversation_id?: string;
    conversation_name?: string;
    created_time: string;
    updated_time?: string;
}

/** 语音线路 */
export interface VoiceLine {
    name: string;
    api_url: string;
    api_user: string;
    api_token?: string;
    max_concurrent_count: number;
    ani_pool_id: string;
    ani_group_id: string;
    enabled: number;
    quota_used: number;
}

/** 线路配额信息 */
export interface LineQuotaInfo {
    name: string;
    quota: number;
}

/** 人工坐席信息 */
export interface HumanAgentInfo {
    user_id: string;
    user_name: string;
    user_email: string;
    user_phone?: string;
    group_id: string;
    team_id: string;
    bot_id: string;
    bot_name: string;
    role: 'admin' | 'agent';
    status: string;
    permission?: string;
    created_time: string;
}

/** 在线坐席用户信息 */
export interface HumanAgentUserInfo {
    bot_id: string;
    bot_name: string;
    user_id: string;
    user_name: string;
    last_heartbeat_time?: string;
}

/** 外部任务名单 */
export interface ExternalTaskList {
    list_id: string;
    list_name: string;
    source_system: string;
    total_count: number;
    created_time: string;
    updated_time?: string;
}

/** 模型服务 */
export interface ModelService {
    tenant_id: string;
    tenant_name: string;
    description?: string;
}

// ===== 请求/响应参数类型 =====

/** 创建呼叫任务参数 */
export interface CreateCallTaskParams {
    task_name: string;
    bot_id: string;
    team_id: string;
    group_id: string;
    task_type: TaskType;
    call_task_type?: CallTaskType;
    quality_model_id?: string;
    summary_model_id?: string;
    line_config: LineConfig;
    priority?: Priority;
    config?: TaskConfig;
    outbound_time_config?: OutboundTimeConfig;
    forbidden_time_config?: ForbiddenTimeConfig;
    task_list_bucket?: string;
    task_list_object_name?: string;
    task_list_name?: string;
    external_task_list_id?: string;
}

/** 更新呼叫任务参数 */
export interface UpdateCallTaskParams extends Partial<CreateCallTaskParams> {
    id: string;
}

/** 任务列表查询参数 */
export interface CallTaskListParams {
    team_id: string;
    group_id: string;
    call_task_type?: CallTaskType;
    limit?: number;
    offset?: number;
}

/** 任务搜索参数 */
export interface CallTaskSearchParams extends CallTaskListParams {
    key_word?: string;
}

/** 通话记录筛选参数 */
export interface FilterCallRecordParams {
    group_id: string;
    team_id: string;
    task_id: string;
    phone_number?: string;
    customer_name?: string;
    start_time?: string;
    end_time?: string;
    status_list?: CallRecordStatus[];
    human_intervention?: string;
    call_duration_sort?: -1 | 0 | 1;
    call_start_time_sort?: -1 | 0 | 1;
    recall_reservation_time_sort?: -1 | 0 | 1;
    phone_number_sort?: -1 | 0 | 1;
    page: number;
    page_size: number;
}

/** 通话记录列表响应 */
export interface CallRecordListResponse {
    list: CallRecordItem[];
    total: number;
    page: number;
    page_size: number;
}

/** 上传任务名单响应 */
export interface UploadTaskListResponse {
    task_list_bucket: string;
    task_list_object_name: string;
    task_list_name: string;
}

/** 重呼参数 */
export interface RecallParams {
    group_id: string;
    team_id: string;
    record_id: string;
}

/** 重呼响应 */
export interface RecallResponse {
    success: boolean;
    message: string;
    new_record_id?: string;
}

/** 批量重呼参数 */
export interface BatchRecallParams {
    group_id: string;
    team_id: string;
    task_id: string;
}

/** 批量重呼响应 */
export interface BatchRecallResponse {
    success: boolean;
    message: string;
    total_records: number;
    recallable_count: number;
    success_count: number;
    failed_count: number;
    new_record_ids?: string[];
    failed_record_ids?: string[];
}

/** 删除记录参数 */
export interface DeleteRecordParams {
    group_id: string;
    team_id: string;
    record_id: string;
}

/** 添加备注参数 */
export interface AddRemarkParams {
    group_id: string;
    team_id: string;
    record_id: string;
    remark: string;
}

/** 策略列表响应 */
export interface StrategyListResponse {
    strategy_list: Array<{
        strategy_id: string;
        strategy_name: string;
        time_slots_enable: TimeSlot[];
        created_time: string;
    }>;
}
