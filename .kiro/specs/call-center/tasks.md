# 实施计划：呼叫中心模块

## 概述

基于需求文档和设计文档，将呼叫中心模块拆分为增量式编码任务。每个任务在前一个任务基础上构建，从基础类型定义开始，逐步实现服务层、状态管理、组件和页面，最终完成路由集成和国际化。所有代码使用 TypeScript，遵循项目现有的 Next.js 14 + Arco Design + Zustand 技术栈。

## 任务

- [x] 1. 定义类型层和服务层
  - [x] 1.1 创建 `src/types/callCenter.ts`，定义所有枚举类型（TaskStatus、CallRecordStatus、TaskType、CallTaskType、Priority、AgentWorkStatus、RetryInterval）和核心业务接口（CallTaskInfo、CallRecordItem、SummaryContent、RemarkItem、VoiceLine、LineQuotaInfo、HumanAgentInfo、HumanAgentUserInfo、ExternalTaskList、ModelService、LineConfig、LineConfigItem、RetryConfig、TaskConfig、TimeSlot、OutboundTimeConfig、ForbiddenTimeConfig），以及所有请求/响应参数类型（CreateCallTaskParams、UpdateCallTaskParams、CallTaskListParams、CallTaskSearchParams、FilterCallRecordParams、CallRecordListResponse、UploadTaskListResponse、RecallParams、RecallResponse、BatchRecallParams、BatchRecallResponse、DeleteRecordParams、AddRemarkParams、StrategyListResponse）
    - 严格按照设计文档和 API 文档中的字段定义
    - _需求: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8_

  - [x] 1.2 创建 `src/services/callCenter.ts`，封装呼叫任务模块全部 API（createCallTask、getCallTaskDetail、updateCallTask、deleteCallTask、getCallTaskList、searchCallTask、startCallTask、pauseCallTask、resumeCallTask、terminateCallTask、uploadTaskList、downloadTemplate、checkBotOccupied、getExternalTaskList、getQualityModelServices、getSummaryModelServices）、通话记录模块全部 API（filterCallRecords、recallRecord、batchRecall、deleteCallRecord、addRemark、getStrategyList）和语音线路配额查询 API（getGroupLineQuota）
    - 使用 `@/common/request` 中的 GET/POST/PATCH/DELETE 方法
    - 上传名单使用 `multipart/form-data` + 10分钟超时（参考 `uploadMark` 模式）
    - 下载模板使用 `responseType: 'blob'`（参考 `exportMark` 模式）
    - 复用 `src/services/user.ts` 中已有的人工坐席 API，不重复封装
    - _需求: 1.9, 1.10, 1.11, 1.12, 1.13, 1.14, 1.15_

  - [ ]* 1.3 编写服务层单元测试
    - 验证每个 service 函数调用正确的 HTTP 方法、路径和参数
    - _需求: 1.9, 1.10, 1.11_

- [x] 2. 创建 Zustand Store 和工具函数
  - [x] 2.1 创建 `src/stores/callCenter.ts`，实现呼叫中心 Zustand Store（使用 `create` + `devtools` 中间件，与 `stores/app.ts` 模式一致），包含：策略列表状态及 fetchStrategyList/setStrategyPage action、任务列表状态及 fetchTaskList/setTaskPage/setTaskFilters action、任务统计状态、呼叫记录状态及 fetchRecordList/setRecordPage/setRecordFilters action、在线坐席状态及 fetchOnlineAgents action、多步骤表单状态及 setFormStep/setFormData/resetForm action、所有 loading 状态管理
    - _需求: 8.1, 8.2, 8.3, 8.4_

  - [x] 2.2 在 Store 或独立工具文件中实现纯函数：任务执行进度计算函数（输入 success_count 和 total_count，输出格式化字符串 `{success_count}/{total_count}({percentage}%)`）、排序状态管理函数（单列排序互斥逻辑 + 页码重置）、在线坐席按 bot_id 分组函数、多步骤表单数据合并函数
    - _需求: 3.3, 4.8, 4.9, 5.4, 2.8_

  - [ ]* 2.3 编写属性测试：多步骤表单数据合并完整性
    - **Property 1: 多步骤表单数据合并完整性**
    - 使用 fast-check 生成任意有效的第一步和第二步表单数据，验证合并后包含两步所有字段且值一致
    - **验证: 需求 2.8**

  - [ ]* 2.4 编写属性测试：任务执行进度计算正确性
    - **Property 2: 任务执行进度计算正确性**
    - 使用 fast-check 生成任意非负整数 success_count 和 total_count（total_count > 0 且 success_count <= total_count），验证输出格式和百分比计算
    - **验证: 需求 3.3**

  - [ ]* 2.5 编写属性测试：通话记录筛选排序状态管理
    - **Property 3: 通话记录筛选排序状态管理**
    - 使用 fast-check 生成任意排序操作序列，验证执行后仅最后操作列有非零排序值，且筛选/排序变更重置页码为 1
    - **验证: 需求 4.8, 4.9**

  - [ ]* 2.6 编写属性测试：在线坐席按 Agent 分组正确性
    - **Property 4: 在线坐席按 Agent 分组正确性**
    - 使用 fast-check 生成任意在线坐席列表，验证按 bot_id 分组后每组 bot_id 相同，且总数无遗漏无重复
    - **验证: 需求 5.4**

- [ ] 3. 检查点 - 确保所有测试通过
  - 确保所有测试通过，如有问题请询问用户。

- [x] 4. 创建国际化翻译文件
  - [x] 4.1 创建 5 个语言目录下的 `call-center.ts` 翻译文件（`src/i18n/zh-CN/call-center.ts`、`src/i18n/en-US/call-center.ts`、`src/i18n/zh-HK/call-center.ts`、`src/i18n/vi-VN/call-center.ts`、`src/i18n/ms-MY/call-center.ts`），覆盖所有表格列标题、按钮文本、表单标签、状态标签、Tab 标签、统计卡片标题、提示信息和错误信息
    - _需求: 7.1, 7.3_

  - [x] 4.2 在 `src/i18n/i18n-config.ts` 的 `loadLangResources` 函数中注册 `callCenter: require('./${lang}/call-center').default`
    - _需求: 7.2_

- [x] 5. 实现基础 UI 组件
  - [x] 5.1 创建 `src/app/(commonLayout)/call-center/components/TabNav/index.tsx`，实现策略列表/任务列表顶部 Tab 切换导航组件，接收 `activeTab` prop，点击通过 `useRouter` 进行路由跳转
    - _需求: 2.4, 3.5, 6.3_

  - [x] 5.2 创建 `src/app/(commonLayout)/call-center/components/StatCards/index.tsx`，实现通用统计卡片栏组件，接收 `items` 数组（label、value、color、icon），任务列表页和呼叫列表页复用
    - _需求: 3.1, 4.2_

  - [x] 5.3 创建 `src/app/(commonLayout)/call-center/components/TaskStatusTag/index.tsx`，根据 TaskStatus 枚举值渲染不同颜色的 Arco Design Tag 组件
    - _需求: 3.3_

  - [x] 5.4 创建 `src/app/(commonLayout)/call-center/components/CallStatusTag/index.tsx`，根据 CallRecordStatus 枚举值渲染不同颜色的 Arco Design Tag 组件
    - _需求: 4.4_

  - [x] 5.5 创建 `src/app/(commonLayout)/call-center/components/RemarkModal/index.tsx`，实现备注输入弹窗，包含 TextArea 输入和提交按钮，调用 `addRemark` API
    - _需求: 4.12, 4.13_

  - [x] 5.6 创建 `src/app/(commonLayout)/call-center/components/ColumnSettings/index.tsx`，实现表格列显示/隐藏设置组件（齿轮图标 + Popover + Checkbox 列表）
    - _需求: 4.7_

  - [x] 5.7 创建 `src/app/(commonLayout)/call-center/components/AgentCard/index.tsx`，实现人工巡航坐席卡片组件，包含卡片头部（Agent 名称 + 在线状态 + 用户名）、聊天气泡区域、底部操作按钮（人工介入、监听、挂断）
    - _需求: 5.3_

- [x] 6. 实现多步骤表单组件
  - [x] 6.1 创建 `src/app/(commonLayout)/call-center/components/MultiStepForm/StepBasicInfo.tsx`，实现第一步基本信息表单，根据 `callTaskType` 动态渲染字段：策略模式（无任务名单，有协同机达折叠区域）、任务模式（有文件上传区域 + 下载模板链接，无协同机达）；包含策略/任务名称、Agent 选择、呼叫类型 Radio、AI 质检/摘要下拉、线路配置区域
    - 文件上传调用 `uploadTaskList` API，下载模板调用 `downloadTemplate` API
    - _需求: 2.6, 3.7, 3.8, 3.9_

  - [x] 6.2 创建 `src/app/(commonLayout)/call-center/components/MultiStepForm/TimeSlotEditor.tsx`，实现时间段编辑器组件，支持自然日（周一至周日时间轴）和工作日/非工作日两种模式的 Tab 切换，支持时间段拖拽/输入设置和快捷导入按钮
    - _需求: 2.7_

  - [x] 6.3 创建 `src/app/(commonLayout)/call-center/components/MultiStepForm/StepTimeConfig.tsx`，实现第二步时间与策略配置表单，包含呼叫时间配置（使用 TimeSlotEditor）、外呼日期范围选择器、禁呼日期（多段）、预约回电截止时间、重呼策略（Radio + Checkbox + 三级间隔下拉）
    - _需求: 2.7, 3.10_

  - [x] 6.4 创建 `src/app/(commonLayout)/call-center/components/MultiStepForm/index.tsx`，实现多步骤表单容器，使用 Arco Design Modal + Steps 组件，管理步骤切换和表单数据，保存时合并两步数据调用创建/更新 API
    - 创建时 `call_task_type` 根据来源页面设置为 `strategy` 或 `task`
    - 编辑时先调用 `getCallTaskDetail` 获取详情填充表单
    - 任务创建提交前调用 `checkBotOccupied` 检查 Agent 占用
    - _需求: 2.5, 2.8, 2.9, 3.6, 3.11, 3.12_

- [ ] 7. 检查点 - 确保所有测试通过
  - 确保所有测试通过，如有问题请询问用户。

- [x] 8. 实现策略列表页
  - [x] 8.1 创建 `src/app/(commonLayout)/call-center/strategy/page.tsx`，实现策略列表页面：顶部 TabNav（activeTab='strategy'）、搜索栏（调用 searchCallTask API）、Arco Design Table 展示策略列表（列：策略名称蓝色链接、呼叫类型、Agent、实际任务数、并发数量、创建人、创建时间、操作）、分页器（每页 20 条）、右上角「+ 新建策略」按钮打开 MultiStepForm
    - 编辑操作打开 MultiStepForm（mode='edit'）
    - 删除操作展示二次确认弹窗后调用 deleteCallTask API
    - 错误处理使用 Message.error()
    - _需求: 2.1, 2.2, 2.3, 2.4, 2.5, 2.9, 2.10, 2.11_

- [x] 9. 实现任务列表页
  - [x] 9.1 创建 `src/app/(commonLayout)/call-center/task/page.tsx`，实现任务列表页面：顶部 TabNav（activeTab='task'）、StatCards 统计卡片栏（任务总数、执行中、待开始、暂停中、执行完成、已结束）、筛选栏（搜索任务名、状态下拉、Agent 下拉、创建人下拉、关联策略下拉）、Arco Design Table 展示任务列表（列：任务名称蓝色链接、Agent、创建人、创建时间、关联策略、执行进度条、任务状态彩色标签、操作）、分页器（每页 20 条）、右上角「+ 新建任务」按钮
    - 操作列根据任务状态动态渲染按钮（pending→开始、running→暂停/终止、paused→恢复/终止、completed/failed/partial/terminated→更多菜单）
    - 所有状态均显示「呼叫列表」和「人工巡航」入口按钮
    - 终止操作需二次确认
    - 错误处理使用 Message.error()
    - _需求: 3.1, 3.2, 3.3, 3.4, 3.5, 3.13, 3.14, 3.15, 3.16_

- [x] 10. 实现呼叫列表页
  - [x] 10.1 创建 `src/app/(commonLayout)/call-center/task/[taskId]/records/page.tsx`，实现呼叫列表页面：顶部面包屑导航（「< 返回」+ 任务名称 + 状态标签 + 基本信息）、StatCards 统计卡片栏（已接听、待呼叫、呼叫中、拨号中、未接听、呼叫失败）+ 操作按钮（继续任务、批量任务）、筛选栏（手机号、客户名、是否呼叫、最近呼叫时间范围、呼叫状态多选）、Arco Design Table 展示通话记录（列：手机号↕、姓名、呼叫状态标签、失败原因、通话时长↕、呼叫时间↕、通话摘要、备注、操作）、ColumnSettings 列设置、分页器（每页 50 条）
    - 排序为单列互斥，筛选/排序变更重置页码为 1
    - 操作列：会话（跳转 conversation_id 详情）、重呼（调用 recallRecord API）、备注（打开 RemarkModal）
    - 批量重呼展示确认弹窗，完成后展示结果统计
    - _需求: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10, 4.11, 4.12, 4.13, 4.14, 4.15_

- [x] 11. 实现人工巡航页
  - [x] 11.1 创建 `src/app/(commonLayout)/call-center/task/[taskId]/cruise/page.tsx`，实现人工巡航页面：左上角「< 人工巡航」返回按钮、右上角控制栏（AI坐席数调节器、应急介入按钮、Agent 筛选下拉、暂停任务按钮、拒头任务按钮）、卡片网格布局（2列）展示在线坐席 AgentCard 列表
    - 调用 humanAgentList API 获取在线坐席，按 bot_id 分组展示
    - 人工介入调用 agentUserRoute API
    - WebSocket 连接 `/human_agent/agent_event` 接收实时消息更新聊天气泡
    - 错误处理使用 Message.error()
    - _需求: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

- [x] 12. 路由注册与侧边栏集成
  - [x] 12.1 创建 `src/app/(commonLayout)/call-center/layout.tsx` 空壳布局文件，继承 commonLayout
    - _需求: 6.1_

  - [x] 12.2 在 `src/app/components/CommonLayout/index.tsx` 的 `menuItems` 数组中新增「呼叫中心」菜单项（key: 'call-center'，pathname: 'call-center/strategy'，带图标），位于现有「智能体」和「知识库」之后
    - _需求: 6.2_

  - [ ]* 12.3 编写路由导航集成测试
    - 验证 Tab 切换、面包屑返回、任务子页面跳转等导航流程
    - _需求: 6.3, 6.4, 6.5, 6.6, 6.7_

- [ ] 13. 最终检查点 - 确保所有测试通过
  - 确保所有测试通过，如有问题请询问用户。

## 备注

- 标记 `*` 的任务为可选任务，可跳过以加速 MVP 交付
- 每个任务引用了具体的需求编号以确保可追溯性
- 检查点确保增量验证
- 属性测试使用 fast-check 库验证设计文档中定义的 4 个正确性属性
- 单元测试验证具体示例和边界情况
- 项目中已有的人工坐席 API（`src/services/user.ts`）直接复用，不重复封装
