# 设计文档：呼叫中心模块

## 概述

呼叫中心模块是客服机器人系统的核心功能扩展，在现有 Next.js 14 App Router 架构上新增4个主要页面：策略列表、任务列表、呼叫列表和人工巡航。模块遵循项目现有的技术栈和代码模式：Arco Design 组件库、Zustand v5 状态管理、Axios 请求封装、i18next 国际化、Tailwind CSS + CSS Modules 样式方案。

### 核心设计目标

1. **一致性**：严格遵循现有项目的代码组织、命名规范和技术选型
2. **复用性**：复用 `src/services/user.ts` 中已有的人工坐席 API 封装
3. **类型安全**：完整的 TypeScript 类型定义覆盖所有 API 数据结构
4. **国际化**：所有用户可见文本通过 i18n 翻译键管理，支持5种语言

### 技术栈确认

| 技术 | 版本/说明 |
|------|-----------|
| Next.js | 14 (App Router) |
| React | 18 |
| UI 组件库 | @arco-design/web-react ^2.65.0 |
| 状态管理 | Zustand ^5.0.1 + devtools |
| HTTP 请求 | Axios (项目封装 GET/POST/PATCH/DELETE) |
| 样式 | Tailwind CSS + CSS Modules |
| 国际化 | i18next + react-i18next |
| 数据请求 Hook | useRequest (基于 ahooks) |
| 工具库 | dayjs, lodash-es, classnames |

## 架构

### 整体架构图

```mermaid
graph TB
    subgraph Pages["页面层 (commonLayout)"]
        SP[策略列表页<br/>/call-center/strategy]
        TP[任务列表页<br/>/call-center/task]
        CL[呼叫列表页<br/>/call-center/task/[taskId]/records]
        HC[人工巡航页<br/>/call-center/task/[taskId]/cruise]
    end

    subgraph Components["组件层"]
        TAB[TabNav 顶部Tab导航]
        MSF[MultiStepForm 多步骤表单]
        SC[StatCards 统计卡片]
        TBL[数据表格组件]
        CRD[坐席卡片组件]
    end

    subgraph Store["状态管理层"]
        CS[callCenter Store<br/>src/stores/callCenter.ts]
    end

    subgraph Services["服务层"]
        CCS[callCenter Service<br/>src/services/callCenter.ts]
        US[user Service<br/>src/services/user.ts<br/>（复用已有坐席API）]
    end

    subgraph Types["类型层"]
        CT[callCenter Types<br/>src/types/callCenter.ts]
    end

    subgraph I18n["国际化"]
        TR[call-center.ts<br/>5种语言翻译文件]
    end

    Pages --> Components
    Pages --> Store
    Store --> Services
    Services --> CT
    Pages --> I18n
    CCS -.-> US
```

### 路由结构

```mermaid
graph LR
    CL["(commonLayout)"] --> CC[call-center/]
    CC --> SL[strategy/ - 策略列表]
    CC --> TL[task/ - 任务列表]
    TL --> TID["[taskId]/"]
    TID --> REC[records/ - 呼叫列表]
    TID --> CRU[cruise/ - 人工巡航]
```

路由注册在 `(commonLayout)` 布局组下，与现有 `app/`、`datasets/` 路由同级。策略列表和任务列表通过页面顶部 Tab 组件切换，呼叫列表和人工巡航作为任务的子页面通过动态路由 `[taskId]` 参数访问。

### 数据流

```mermaid
sequenceDiagram
    participant P as 页面组件
    participant S as Zustand Store
    participant SV as Service 层
    participant API as 后端 API

    P->>S: 调用 action (如 fetchTaskList)
    S->>S: 设置 loading = true
    S->>SV: 调用 service 函数
    SV->>API: HTTP 请求
    API-->>SV: 响应数据
    SV-->>S: 返回类型化数据
    S->>S: 更新 state + loading = false
    S-->>P: 触发重渲染
```

页面组件也可直接使用 `useRequest` Hook 进行局部数据请求（如表单提交、单次操作），不必所有请求都经过 Store。


## 组件与接口

### 文件结构

```
src/
├── app/(commonLayout)/call-center/
│   ├── layout.tsx                          # 呼叫中心布局（空壳，继承 commonLayout）
│   ├── strategy/
│   │   └── page.tsx                        # 策略列表页
│   ├── task/
│   │   ├── page.tsx                        # 任务列表页
│   │   └── [taskId]/
│   │       ├── records/
│   │       │   └── page.tsx                # 呼叫列表页
│   │       └── cruise/
│   │           └── page.tsx                # 人工巡航页
│   └── components/
│       ├── TabNav/
│       │   └── index.tsx                   # 策略/任务 Tab 切换导航
│       ├── MultiStepForm/
│       │   ├── index.tsx                   # 多步骤表单容器
│       │   ├── StepBasicInfo.tsx            # 第一步：基本信息
│       │   ├── StepTimeConfig.tsx           # 第二步：时间与策略配置
│       │   └── TimeSlotEditor.tsx           # 时间段编辑器组件
│       ├── StatCards/
│       │   └── index.tsx                   # 统计卡片栏
│       ├── TaskStatusTag/
│       │   └── index.tsx                   # 任务状态彩色标签
│       ├── CallStatusTag/
│       │   └── index.tsx                   # 通话状态彩色标签
│       ├── RemarkModal/
│       │   └── index.tsx                   # 备注输入弹窗
│       ├── AgentCard/
│       │   └── index.tsx                   # 人工巡航坐席卡片
│       └── ColumnSettings/
│           └── index.tsx                   # 表格列显示/隐藏设置
├── services/
│   └── callCenter.ts                       # 呼叫中心 API 服务封装
├── types/
│   └── callCenter.ts                       # 呼叫中心类型定义
├── stores/
│   └── callCenter.ts                       # 呼叫中心 Zustand Store
└── i18n/
    ├── zh-CN/call-center.ts
    ├── en-US/call-center.ts
    ├── zh-HK/call-center.ts
    ├── vi-VN/call-center.ts
    └── ms-MY/call-center.ts
```

### 核心组件接口

#### TabNav - 顶部 Tab 导航

```typescript
interface TabNavProps {
  activeTab: 'strategy' | 'task';
}
```

在策略列表页和任务列表页顶部渲染，点击 Tab 通过 `next/navigation` 的 `useRouter` 进行路由跳转。

#### MultiStepForm - 多步骤表单

```typescript
interface MultiStepFormProps {
  visible: boolean;
  mode: 'create' | 'edit';
  callTaskType: 'strategy' | 'task';
  initialData?: Partial<CallTaskInfo>;
  onClose: () => void;
  onSuccess: () => void;
}
```

使用 Arco Design `Modal` + `Steps` 组件实现。内部维护当前步骤状态和表单数据。第一步为 `StepBasicInfo`，第二步为 `StepTimeConfig`。表单验证使用 Arco Design `Form` 组件的内置校验。

#### StepBasicInfo - 基本信息步骤

```typescript
interface StepBasicInfoProps {
  callTaskType: 'strategy' | 'task';
  form: FormInstance;
}
```

根据 `callTaskType` 动态渲染不同字段：
- `strategy`：无任务名单上传，有协同机达折叠区域
- `task`：有任务名单上传（文件拖拽区域 + 下载模板链接），无协同机达

#### StepTimeConfig - 时间与策略配置步骤

```typescript
interface StepTimeConfigProps {
  form: FormInstance;
}
```

包含呼叫时间配置（自然日/工作日 Tab 切换）、外呼日期范围、禁呼日期、预约回电截止时间、重呼策略。

#### StatCards - 统计卡片栏

```typescript
interface StatCardsProps {
  items: Array<{
    label: string;
    value: number;
    color: string;
    icon: React.ReactNode;
  }>;
}
```

通用统计卡片组件，任务列表页和呼叫列表页复用，传入不同的统计项。

#### AgentCard - 坐席卡片

```typescript
interface AgentCardProps {
  agentInfo: HumanAgentUserInfo;
  messages: ChatMessage[];
  onIntervene: (botId: string, conversationId?: string) => void;
  onListen: (botId: string) => void;
  onHangup: (botId: string) => void;
}
```

人工巡航页的核心组件，以卡片形式展示坐席实时通话。通过 WebSocket 接收实时消息更新聊天气泡。

### Service 层接口

#### callCenter.ts 服务函数

```typescript
// === 呼叫任务模块 ===
export const createCallTask = (params: CreateCallTaskParams) => POST<CallTaskInfo>('/call_task', params);
export const getCallTaskDetail = (params: { id: string }) => GET<CallTaskInfo>('/call_task', params);
export const updateCallTask = (params: UpdateCallTaskParams) => PATCH<CallTaskInfo>('/call_task', params);
export const deleteCallTask = (params: { id: string }) => DELETE('/call_task', params);
export const getCallTaskList = (params: CallTaskListParams) => GET<CommonListResponse<CallTaskInfo>>('/call_task/list', params);
export const searchCallTask = (params: CallTaskSearchParams) => GET<CommonListResponse<CallTaskInfo>>('/call_task/search', params);
export const startCallTask = (params: { id: string }) => POST<CallTaskInfo>('/call_task/start', params);
export const pauseCallTask = (params: { id: string }) => POST<CallTaskInfo>('/call_task/pause', params);
export const resumeCallTask = (params: { id: string }) => POST<CallTaskInfo>('/call_task/resume', params);
export const terminateCallTask = (params: { id: string }) => POST<CallTaskInfo>('/call_task/terminate', params);
export const uploadTaskList = (data: FormData) => POST<UploadTaskListResponse>('/call_task/upload_task_list', data, {
  headers: new AxiosHeaders({ 'Content-Type': 'multipart/form-data' }),
  timeout: 1000 * 60 * 10,
});
export const downloadTemplate = (params: { bot_id: string }) => GET('/call_task/download_template', params, { responseType: 'blob' });
export const checkBotOccupied = (params: { bot_id: string }) => GET<{ is_occupied: boolean }>('/call_task/bot', params);
export const getExternalTaskList = (params: { team_id: string; group_id: string }) => GET<CommonListResponse<ExternalTaskList>>('/call_task/external_task_list', params);
export const getQualityModelServices = () => GET<{ list: ModelService[] }>('/call_task/quality_model_services');
export const getSummaryModelServices = () => GET<{ list: ModelService[] }>('/call_task/summary_model_services');

// === 通话记录模块 ===
export const filterCallRecords = (params: FilterCallRecordParams) => POST<CallRecordListResponse>('/call_record/filter', params);
export const recallRecord = (params: RecallParams) => POST<RecallResponse>('/call_record/recall', params);
export const batchRecall = (params: BatchRecallParams) => POST<BatchRecallResponse>('/call_record/batch_recall', params);
export const deleteCallRecord = (params: DeleteRecordParams) => POST<{ success: boolean; message: string }>('/call_record/delete', params);
export const addRemark = (params: AddRemarkParams) => POST<{ success: boolean; message: string }>('/call_record/remark', params);
export const getStrategyList = (params: { group_name: string; team_name: string }) => GET<StrategyListResponse>('/call_record/strategy_list', params);

// === 语音线路模块 ===
export const getGroupLineQuota = (params: { group_id: string; team_id: string }) => GET<{ line_infos: LineQuotaInfo[] }>('/voice/line/group/quota', params);
```

**复用说明**：以下人工坐席 API 已在 `src/services/user.ts` 中封装，直接 import 使用：
- `agentLogin` / `agentLogout` - 坐席登录/登出
- `agentList` - 坐席列表
- `agentAdd` / `agentDel` - 坐席成员管理
- `agentChangestatus` - 修改坐席状态
- `agentInfo` - 坐席信息
- `setWorkStatus` - 设置工作状态
- `humanAgentList` - 在线坐席列表
- `agentUserRoute` - 用户转人工
- `agentChatHistory` - 会话历史
- `checkUserStatus` - 检查用户状态


## 数据模型

### 核心类型定义 (src/types/callCenter.ts)

#### 枚举类型

```typescript
// 任务状态
export type TaskStatus = 'pending' | 'running' | 'paused' | 'completed' | 'failed' | 'partial' | 'terminated';

// 通话状态
export type CallRecordStatus = 'pending' | 'calling' | 'answered' | 'ended' | 'unanswered' | 'voicemail' | 'failed';

// 任务类型
export type TaskType = 'inbound' | 'outbound';

// 呼叫任务类型
export type CallTaskType = 'task' | 'strategy';

// 优先级
export type Priority = 'normal' | 'high';

// 坐席工作状态
export type AgentWorkStatus = 'at_work' | 'at_break';

// 重呼间隔
export type RetryInterval = '15minutes' | '30minutes' | '1hour' | '2hours' | 'nextday';
```

#### 核心业务接口

```typescript
// 线路配置项
export interface LineConfigItem {
  line_id: string;
  line_name: string;
  phone_number: string;
  provider: string;
  quota: number;
}

// 线路配置
export interface LineConfig {
  lines: LineConfigItem[];
}

// 重呼策略配置
export interface RetryConfig {
  first_retry_interval?: RetryInterval;
  second_retry_interval?: RetryInterval;
  third_retry_interval?: RetryInterval;
}

// 任务配置
export interface TaskConfig {
  retry_config?: RetryConfig;
}

// 时间段
export interface TimeSlot {
  date: string;
  start_time: string;
  end_time: string;
}

// 外呼时间配置
export interface OutboundTimeConfig {
  time_slots: TimeSlot[];
  call_time_config?: string;
}

// 禁呼时间配置
export interface ForbiddenTimeConfig {
  time_slots: TimeSlot[];
}

// 呼叫任务信息（核心实体）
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

// 通话摘要内容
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

// 备注项
export interface RemarkItem {
  remark: string;
  remark_user: string;
  remark_username: string;
  remark_time: string;
}

// 通话记录项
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

// 语音线路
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

// 线路配额信息
export interface LineQuotaInfo {
  name: string;
  quota: number;
}

// 人工坐席信息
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

// 在线坐席用户信息
export interface HumanAgentUserInfo {
  bot_id: string;
  bot_name: string;
  user_id: string;
  user_name: string;
  last_heartbeat_time?: string;
}

// 外部任务名单
export interface ExternalTaskList {
  list_id: string;
  list_name: string;
  source_system: string;
  total_count: number;
  created_time: string;
  updated_time?: string;
}

// 模型服务
export interface ModelService {
  tenant_id: string;
  tenant_name: string;
  description?: string;
}
```

#### 请求/响应参数类型

```typescript
// 创建呼叫任务参数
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

// 更新呼叫任务参数
export interface UpdateCallTaskParams extends Partial<CreateCallTaskParams> {
  id: string;
}

// 任务列表查询参数
export interface CallTaskListParams {
  team_id: string;
  group_id: string;
  call_task_type?: CallTaskType;
  limit?: number;
  offset?: number;
}

// 任务搜索参数
export interface CallTaskSearchParams extends CallTaskListParams {
  key_word?: string;
}

// 通话记录筛选参数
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

// 通话记录列表响应
export interface CallRecordListResponse {
  list: CallRecordItem[];
  total: number;
  page: number;
  page_size: number;
}

// 上传任务名单响应
export interface UploadTaskListResponse {
  task_list_bucket: string;
  task_list_object_name: string;
  task_list_name: string;
}

// 重呼参数
export interface RecallParams {
  group_id: string;
  team_id: string;
  record_id: string;
}

// 重呼响应
export interface RecallResponse {
  success: boolean;
  message: string;
  new_record_id?: string;
}

// 批量重呼参数
export interface BatchRecallParams {
  group_id: string;
  team_id: string;
  task_id: string;
}

// 批量重呼响应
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

// 删除记录参数
export interface DeleteRecordParams {
  group_id: string;
  team_id: string;
  record_id: string;
}

// 添加备注参数
export interface AddRemarkParams {
  group_id: string;
  team_id: string;
  record_id: string;
  remark: string;
}

// 策略列表响应
export interface StrategyListResponse {
  strategy_list: Array<{
    strategy_id: string;
    strategy_name: string;
    time_slots_enable: TimeSlot[];
    created_time: string;
  }>;
}
```

### Zustand Store 结构 (src/stores/callCenter.ts)

```typescript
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
  taskFilters: {
    keyword?: string;
    status?: TaskStatus;
    botId?: string;
    createdBy?: string;
    strategyId?: string;
  };

  // 任务统计
  taskStats: Record<TaskStatus | 'total', number>;

  // 呼叫记录
  recordList: CallRecordItem[];
  recordTotal: number;
  recordLoading: boolean;
  recordPage: number;
  recordFilters: Partial<FilterCallRecordParams>;
  recordStats: Record<CallRecordStatus, number>;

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
  fetchStrategyList: (params: CallTaskListParams) => Promise<void>;
  setStrategyPage: (page: number) => void;

  // 任务
  fetchTaskList: (params: CallTaskListParams) => Promise<void>;
  setTaskPage: (page: number) => void;
  setTaskFilters: (filters: Partial<CallCenterState['taskFilters']>) => void;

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
```

Store 使用 `create` + `devtools` 中间件创建，与现有 `stores/app.ts` 模式一致。


## 正确性属性

*正确性属性是在系统所有有效执行中都应成立的特征或行为——本质上是关于系统应该做什么的形式化陈述。属性是人类可读规范与机器可验证正确性保证之间的桥梁。*

### Property 1: 多步骤表单数据合并完整性

*For any* 有效的第一步表单数据（包含 task_name、bot_id、task_type、line_config 等字段）和有效的第二步表单数据（包含 outbound_time_config、forbidden_time_config、config 等字段），合并后的请求体应包含两步的所有字段，且每个字段的值与原始输入一致。

**Validates: Requirements 2.8**

### Property 2: 任务执行进度计算正确性

*For any* 非负整数 success_count 和 total_count（其中 total_count > 0 且 success_count <= total_count），进度计算函数应返回格式为 `{success_count}/{total_count}({percentage}%)` 的字符串，其中 percentage 等于 `Math.round(success_count / total_count * 100)`。

**Validates: Requirements 3.3**

### Property 3: 通话记录筛选排序状态管理

*For any* 排序操作序列（每次操作指定一个列名和排序方向），执行操作后的排序状态中应只有最后操作的列具有非零排序值，其余列的排序值均为 0；且任何筛选条件或排序方式的变更都应将当前页码重置为 1。

**Validates: Requirements 4.8, 4.9**

### Property 4: 在线坐席按 Agent 分组正确性

*For any* 在线坐席列表数据，按 bot_id 分组后，每个分组内的所有坐席记录的 bot_id 应相同，且所有分组的坐席总数应等于原始列表的坐席总数（无遗漏、无重复）。

**Validates: Requirements 5.4**

## 错误处理

### 全局错误处理策略

项目已有的 `src/common/request.ts` 提供了统一的错误处理机制：
- **401 未授权**：自动跳转登录页
- **通用错误**：非 silent 模式下通过 `Message.error()` 展示错误信息
- **静默模式**：通过 `{ silent: true }` 配置抑制错误弹窗

### 模块级错误处理

| 场景 | 处理方式 |
|------|----------|
| 策略/任务创建/编辑失败 | `Message.error()` 展示后端返回的错误信息，表单保持当前状态不关闭 |
| 策略/任务删除失败 | `Message.error()` 展示错误信息 |
| 任务生命周期操作失败（开始/暂停/恢复/终止） | `Message.error()` 展示错误信息，任务状态不变 |
| 文件上传失败 | `Message.error()` 展示错误信息，上传区域恢复可操作状态 |
| 文件下载失败 | `Message.error()` 展示错误信息 |
| Agent 占用检查失败 | `Message.warning()` 提示 Agent 已被占用，阻止提交 |
| 重呼/批量重呼失败 | `Message.error()` 展示错误信息 |
| 备注保存失败 | `Message.error()` 展示错误信息，弹窗保持打开 |
| 人工介入失败 | `Message.error()` 展示错误信息 |
| WebSocket 连接断开 | 自动重连机制，展示连接状态指示器 |
| 列表数据加载失败 | 展示空状态提示，提供重试按钮 |

### 表单验证

使用 Arco Design `Form` 组件的内置验证规则：
- 必填字段：`rules={[{ required: true, message: t('callCenter.form.required') }]}`
- 文件大小限制：上传前客户端校验文件大小 ≤ 10MB
- 文件格式限制：`accept=".xlsx,.csv"`

## 测试策略

### 双重测试方法

本模块采用单元测试 + 属性测试的双重测试策略：

#### 属性测试 (Property-Based Testing)

使用 `fast-check` 库进行属性测试，每个属性测试最少运行 100 次迭代。

适用场景：
- 表单数据合并逻辑（Property 1）
- 进度计算函数（Property 2）
- 排序/筛选状态管理（Property 3）
- 坐席分组逻辑（Property 4）

每个属性测试需标注对应的设计属性：
```typescript
// Feature: call-center, Property 1: 多步骤表单数据合并完整性
```

配置：
```typescript
fc.assert(
  fc.property(/* ... */),
  { numRuns: 100 }
);
```

#### 单元测试 (Example-Based Testing)

使用 Jest + React Testing Library 进行组件和逻辑测试。

覆盖范围：
- 页面组件渲染和交互（Tab 切换、按钮点击、表单提交）
- Service 函数调用正确性（HTTP 方法、路径、参数）
- Store action 行为（数据获取、状态更新、loading 管理）
- 状态到操作按钮映射（7种任务状态 → 操作按钮集合）
- 错误处理流程（API 错误 → 错误提示 → 状态恢复）
- 文件上传/下载流程
- 国际化文本渲染

#### 集成测试

- Service 层与后端 API 的端到端验证
- WebSocket 连接和消息接收
- 路由导航和参数传递

### 测试文件组织

```
src/__tests__/
├── call-center/
│   ├── utils.test.ts              # 纯函数单元测试 + 属性测试
│   ├── services.test.ts           # Service 层测试
│   ├── store.test.ts              # Store 测试
│   ├── StrategyListPage.test.tsx  # 策略列表页组件测试
│   ├── TaskListPage.test.tsx      # 任务列表页组件测试
│   ├── CallListPage.test.tsx      # 呼叫列表页组件测试
│   └── HumanCruisePage.test.tsx   # 人工巡航页组件测试
```
