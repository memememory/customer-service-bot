# 需求文档：呼叫中心模块

## 简介

呼叫中心模块是客服机器人系统的核心功能扩展，为用户提供完整的外呼/呼入任务管理、通话记录查看、语音线路配置和人工坐席实时监控能力。该模块基于现有 Next.js 14 应用架构，使用 Arco Design 组件库、Zustand 状态管理和 Axios 请求封装，构建4个主要页面：策略列表、任务列表、呼叫列表和人工巡航。

## UI 参考说明

本需求文档基于 12 张 UI 参考截图、`call_center_api_doc.md` 接口文档、`test_call_center_api.py` 接口测试脚本以及 `customer-service-bot-master` 现有前端代码编写。

## 术语表

- **呼叫中心系统（Call_Center_System）**：本次构建的呼叫中心前端模块，包含策略列表、任务列表、呼叫列表、人工巡航四个页面
- **策略列表页（Strategy_List_Page）**：呼叫中心下的策略管理页面，用于创建和管理 `call_task_type=strategy` 类型的呼叫任务
- **任务列表页（Task_List_Page）**：呼叫中心下的任务管理页面，用于创建和管理 `call_task_type=task` 类型的呼叫任务，并支持任务生命周期操作
- **呼叫列表页（Call_List_Page）**：从任务列表进入的子页面，展示某个任务下的所有通话记录，支持筛选、排序、重呼和备注
- **人工巡航页（Human_Cruise_Page）**：从任务列表进入的子页面，以卡片网格布局展示在线坐席的实时通话监控，支持人工介入、监听和挂断操作
- **多步骤表单（Multi_Step_Form）**：策略和任务的创建/编辑均采用多步骤弹窗表单，第一步为基本信息配置，第二步为时间配置和重呼策略
- **呼叫任务（Call_Task）**：系统中的核心业务实体，包含策略（strategy）和任务（task）两种类型
- **通话记录（Call_Record）**：呼叫任务执行后产生的单条通话数据
- **语音线路（Voice_Line）**：外呼使用的电话线路资源，具有并发配额限制
- **人工坐席（Human_Agent）**：参与呼叫任务的人工客服人员
- **重呼（Recall）**：对未接听、语音信箱或呼叫失败的通话记录重新发起呼叫
- **质检模型（Quality_Model）**：用于对通话进行AI质量检测的模型服务
- **摘要模型（Summary_Model）**：用于对通话内容生成AI摘要的模型服务
- **线路配额（Line_Quota）**：分配给特定组织的语音线路最大并发数
- **协同机达（MASA_Config）**：策略表单中的折叠配置区域，包含实施和客群字段，用于与外部 MASA 系统对接
- **Service_Layer**：位于 `src/services/` 目录下的 API 请求封装层，使用项目统一的 GET/POST/PATCH/DELETE 方法（来自 `@/common/request`）
- **Type_Layer**：位于 `src/types/` 目录下的 TypeScript 类型定义层
- **Store_Layer**：使用 Zustand（v5 + devtools 中间件）实现的前端状态管理层，现有 Store 位于 `src/stores/app.ts`
- **CommonLayout**：项目主布局组 `(commonLayout)`，包含左侧 100px 宽侧边栏（SideMenu 组件）、AccountDropdown 和 Watermark，当前菜单项为"智能体"和"知识库"
- **useRequest**：基于 ahooks `useRequest` 的自定义 Hook（`src/hooks/useRequest.tsx`），支持 manual 模式、silent 错误处理和 successMessage 提示
- **i18n_Config**：i18n 配置位于 `src/i18n/i18n-config.ts`，翻译文件按模块拆分（如 `common.ts`、`app.ts`），通过 `require` 动态加载，支持 5 种语言（en-US、zh-CN、zh-HK、vi-VN、ms-MY）

## 需求

### 需求 1：Service 层与 Type 层定义

**用户故事：** 作为开发者，我希望呼叫中心模块拥有完整的 TypeScript 类型定义和 API 服务封装，以便前端页面能够类型安全地调用后端接口。

#### 验收标准

1. THE Type_Layer SHALL 在 `src/types/callCenter.ts` 中定义 `CallTaskInfo` 接口，包含 API 文档 1.3 节中定义的全部字段（id、task_name、bot_id、bot_name、team_id、group_id、task_type、task_type_label、call_task_type、call_task_type_label、quality_model_id、summary_model_id、line_config、priority、priority_label、status、status_label、total_count、success_count、failed_count、start_time、end_time、call_date、config、outbound_time_config、forbidden_time_config、task_list_name、external_task_list_id、created_by、created_by_name、created_time、updated_by、updated_time 等）
2. THE Type_Layer SHALL 定义 `CallRecordItem` 接口，包含 API 文档 2.1 节中定义的全部字段（id、task_id、task_name、customer_phone、customer_name、expect_call_time、status、fail_reason、call_start_time、call_end_time、call_duration、recall_reservation、recall_reservation_time、summary_content、human_intervention、remarks、conversation_id、conversation_name、created_time、updated_time）
3. THE Type_Layer SHALL 定义 `SummaryContent` 接口，包含 API 文档 2.1 节中 summary_content 的全部字段（human_intervention、intervention_reasons、risk_points、can_repay_normally、repayment_difficulty_reason、promised_monthly_repayment、receivable_amount、receivable_repayment_period、self_answered、repayment_willingness 等）
4. THE Type_Layer SHALL 定义 `RemarkItem` 接口（remark、remark_user、remark_username、remark_time）
5. THE Type_Layer SHALL 定义 `VoiceLine` 接口，包含 API 文档 3.3 节中定义的全部字段（name、api_url、api_user、api_token、max_concurrent_count、ani_pool_id、ani_group_id、enabled、quota_used）
6. THE Type_Layer SHALL 定义 `HumanAgentInfo` 接口和 `HumanAgentUserInfo` 接口，包含 API 文档 4.4 和 4.13 节中定义的全部字段
7. THE Type_Layer SHALL 定义所有枚举类型，包括任务状态（pending、running、paused、completed、failed、partial、terminated）、通话状态（pending、calling、answered、ended、unanswered、voicemail、failed）、任务类型（inbound、outbound）、呼叫任务类型（task、strategy）、优先级（normal、high）和坐席工作状态（at_work、at_break）
8. THE Type_Layer SHALL 定义 `LineConfig`、`RetryConfig`、`OutboundTimeConfig`、`ForbiddenTimeConfig`、`TimeSlot`、`ExternalTaskList`、`ModelService` 等辅助接口
9. THE Service_Layer SHALL 在 `src/services/callCenter.ts` 中封装呼叫任务模块的全部 API，包括：创建任务（POST /call_task）、获取详情（GET /call_task）、更新任务（PATCH /call_task）、删除任务（DELETE /call_task）、获取列表（GET /call_task/list）、搜索（GET /call_task/search）、开始（POST /call_task/start）、暂停（POST /call_task/pause）、恢复（POST /call_task/resume）、终止（POST /call_task/terminate）、上传名单（POST /call_task/upload_task_list）、下载模板（GET /call_task/download_template）、检查Agent占用（GET /call_task/bot）、获取外部名单（GET /call_task/external_task_list）、获取质检模型列表（GET /call_task/quality_model_services）、获取摘要模型列表（GET /call_task/summary_model_services）
10. THE Service_Layer SHALL 在 `src/services/callCenter.ts` 中封装通话记录模块的全部 API，包括：筛选记录（POST /call_record/filter）、单条重呼（POST /call_record/recall）、批量重呼（POST /call_record/batch_recall）、删除记录（POST /call_record/delete）、添加备注（POST /call_record/remark）、获取策略列表（GET /call_record/strategy_list）
11. THE Service_Layer SHALL 在 `src/services/callCenter.ts` 中封装语音线路配额查询 API（GET /voice/line/group/quota）
12. THE Service_Layer SHALL 注意 `src/services/user.ts` 中已存在部分人工坐席 API 封装（agentLogin、agentLogout、agentList、agentAdd、agentDel、agentChangestatus、agentInfo、setWorkStatus、humanAgentList 等），呼叫中心模块应复用这些已有的服务函数，仅在 `callCenter.ts` 中补充缺失的接口
13. THE Service_Layer SHALL 遵循项目现有的服务封装模式，使用 `@/common/request` 中的 GET、POST、PATCH、DELETE 方法，并为每个函数指定正确的泛型返回类型。注意：根据后端接口测试脚本（`test_call_center_api.py`）确认，所有 API 实际路径均带 `/api/` 前缀（如 `/api/call_task`、`/api/call_record/filter` 等），但项目的 Axios 实例已配置 `baseURL` 为 `process.env.NEXT_PUBLIC_API_BASE_URL`，Service 层中的路径应与现有服务保持一致（参考 `src/services/app.ts` 中的路径风格）
14. WHEN 上传任务名单文件时，THE Service_Layer SHALL 使用 `multipart/form-data` 请求头，并设置合理的超时时间（参考 `src/services/app.ts` 中 `uploadMark` 的实现模式）
15. WHEN 下载任务名单模板时，THE Service_Layer SHALL 使用 `responseType: 'blob'` 配置以接收二进制文件流（参考 `src/services/app.ts` 中 `exportMark` 的实现模式）

### 需求 2：策略列表页

**用户故事：** 作为呼叫中心管理员，我希望能够创建和管理呼叫策略，以便为不同业务场景配置不同的呼叫参数（Agent、质检模型、摘要模型、线路配额、呼叫时间、重呼策略等）。

#### 验收标准

1. WHEN 用户进入策略列表页时，THE Strategy_List_Page SHALL 调用 `/call_task/list` 接口（过滤 `call_task_type=strategy`）获取策略列表，并以表格形式展示以下列：策略名称（蓝色可点击链接）、呼叫类型、Agent、实际任务数、并发数量、创建人、创建时间、操作（编辑、删除）
2. THE Strategy_List_Page SHALL 在页面顶部提供搜索栏（模糊匹配策略名称，调用 `/call_task/search` 接口）
3. THE Strategy_List_Page SHALL 支持分页加载，每页默认展示 20 条数据，底部显示总条数和页码切换器
4. THE Strategy_List_Page SHALL 在页面顶部通过 Tab 切换与任务列表页共享导航，Tab 项为「策略列表」和「任务列表」
5. WHEN 用户点击右上角「+ 新建策略」按钮时，THE Strategy_List_Page SHALL 展示多步骤弹窗表单（Multi_Step_Form）
6. THE Multi_Step_Form 第一步「基本信息」SHALL 包含以下字段：
   - 策略名称（必填，文本输入）
   - Agent 选择（必填，下拉选择，数据来自 Agent 列表）
   - 呼叫类型（必填，Radio 选择：呼出/呼入）
   - AI 质检（可选，下拉选择，数据来自 `/call_task/quality_model_services`）
   - AI 摘要（可选，下拉选择，数据来自 `/call_task/summary_model_services`）
   - 线路配置（必填，展开区域，显示「并发数量」配置和「最大并发数」下拉，支持「+ 添加」多条线路，数据来自 `/voice/line/group/quota`）
   - 协同机达（可折叠区域，包含「实施」下拉和「客群」下拉字段）
   - 底部「下一步」按钮
7. THE Multi_Step_Form 第二步「时间与策略配置」SHALL 包含以下字段：
   - 呼叫时间配置：支持「自然日」和「工作日/非工作日」两种模式的 Tab 切换
   - 自然日模式：展示周一至周日的时间轴表格（横轴 0:00-21:00），每天可通过拖拽或输入设置呼叫时间段（如 9:00-18:00），支持「导入周六」「导入周五」等快捷按钮批量复制时间段
   - 工作日/非工作日模式：展示「工作日」和「节假日」两行时间轴，分别配置呼叫时间段
   - 外呼日期范围：日期范围选择器（开始日期 ~ 结束日期）
   - 禁呼日期：日期范围选择器 + 「+」按钮支持添加多个禁呼时间段
   - 预约回电截止时间：时间选择器（如 22:00:00），带提示文字"允许客户在此时间前回电/最晚回电时间"
   - 重呼策略：Radio 选择「无策略」/「通话已结束」，选择后展示 Checkbox（「未接听」「语音信箱」）和三级重呼间隔下拉（第一次未接听、第二次未接听、第三次未接听，可选值：无/15分钟/30分钟/1小时/2小时/次日）
   - 底部「上一步」和「保存」按钮
8. WHEN 用户在第二步点击「保存」时，THE Strategy_List_Page SHALL 将两步表单数据合并，调用 `POST /call_task` 接口（`call_task_type=strategy`），成功后关闭弹窗并刷新列表
9. WHEN 用户点击某条策略的「编辑」操作时，THE Strategy_List_Page SHALL 调用 `GET /call_task` 获取详情，以相同的多步骤弹窗展示编辑表单（标题为「编辑策略」），用户修改后调用 `PATCH /call_task` 接口保存
10. WHEN 用户点击某条策略的「删除」操作时，THE Strategy_List_Page SHALL 展示二次确认弹窗，确认后调用 `DELETE /call_task` 接口删除该策略
11. IF 策略创建或编辑接口返回错误，THEN THE Strategy_List_Page SHALL 在页面上展示具体的错误信息（使用 Arco Design Message 组件），表单保持当前填写状态不丢失

### 需求 3：任务列表页

**用户故事：** 作为呼叫中心管理员，我希望能够创建和管理呼叫任务，并控制任务的执行生命周期（开始、暂停、恢复、终止），以便高效地执行批量外呼工作。

#### 验收标准

1. WHEN 用户进入任务列表页时，THE Task_List_Page SHALL 在页面顶部展示统计卡片栏，显示以下指标（各带图标和颜色区分）：任务总数、执行中、待开始、暂停中、执行完成、已结束
2. THE Task_List_Page SHALL 在统计卡片下方提供筛选栏，包含：搜索任务名（文本输入）、全部状态（下拉筛选）、全部 Agent（下拉筛选）、全部创建人（下拉筛选）、全部关联策略（下拉筛选）
3. WHEN 用户进入任务列表页时，THE Task_List_Page SHALL 调用 `/call_task/list` 接口（过滤 `call_task_type=task`）获取任务列表，并以表格形式展示以下列：任务名称（蓝色可点击链接）、Agent、创建人、创建时间、关联策略、执行进度（进度条，显示如 37/59(46%)）、任务状态（彩色标签）、操作
4. THE Task_List_Page SHALL 支持分页加载，每页默认展示 20 条数据，底部显示总条数和页码切换器
5. THE Task_List_Page SHALL 在页面顶部通过 Tab 切换与策略列表页共享导航
6. WHEN 用户点击右上角「+ 新建任务」按钮时，THE Task_List_Page SHALL 展示多步骤弹窗表单（Multi_Step_Form）
7. THE Multi_Step_Form 第一步「基本信息」SHALL 包含以下字段：
   - 任务名称（必填，文本输入，placeholder "请输入任务名称"）
   - Agent 选择（必填，下拉选择）
   - 呼叫类型（必填，Radio 选择：呼出/呼入）
   - 任务名单（必填，文件上传区域：支持点击或拖拽上传，接受 .xlsx/.csv 格式，最大 10MB，区域内显示「下载模板」蓝色链接）
   - AI 质检（可选，下拉选择）
   - AI 摘要（可选，下拉选择）
   - 线路配置（输入框 + 「+ 添加」按钮）
   - 底部「下一步」按钮
8. WHEN 用户上传任务名单文件时，THE Task_List_Page SHALL 调用 `POST /call_task/upload_task_list` 接口上传文件，并将返回的 `task_list_bucket`、`task_list_object_name`、`task_list_name` 保存到表单状态中
9. WHEN 用户点击「下载模板」链接时，THE Task_List_Page SHALL 调用 `GET /call_task/download_template` 接口下载模板文件，并触发浏览器文件下载
10. THE Multi_Step_Form 第二步 SHALL 包含与策略编辑相同的时间配置和重呼策略字段（呼叫时间、外呼日期范围、禁呼日期、预约回电截止时间、重呼策略）
11. WHEN 用户提交任务创建表单时，THE Task_List_Page SHALL 先调用 `GET /call_task/bot` 检查所选 Agent 是否被占用；IF Agent 已被占用，THEN THE Task_List_Page SHALL 展示提示信息告知用户该 Agent 已有未完成任务
12. WHEN Agent 未被占用且表单验证通过时，THE Task_List_Page SHALL 调用 `POST /call_task` 接口创建任务（`call_task_type=task`），成功后关闭弹窗并刷新列表
13. THE Task_List_Page 操作列 SHALL 根据任务状态展示不同的操作按钮：
    - 所有状态：「呼叫列表」和「人工巡航」入口按钮
    - `pending`（待开始）：显示「开始」按钮（调用 `POST /call_task/start`）
    - `running`（执行中）：显示「暂停」（调用 `POST /call_task/pause`）和「终止」按钮（二次确认后调用 `POST /call_task/terminate`）
    - `paused`（暂停中）：显示「恢复」（调用 `POST /call_task/resume`）和「终止」按钮
    - `completed`/`failed`/`partial`/`terminated`：显示「...」更多菜单（包含查看、删除等）
14. WHEN 用户点击某条任务行的「呼叫列表」按钮时，THE Task_List_Page SHALL 导航至呼叫列表页，并传递该任务的 `task_id`
15. WHEN 用户点击某条任务行的「人工巡航」按钮时，THE Task_List_Page SHALL 导航至人工巡航页
16. IF 任务操作接口（开始/暂停/恢复/终止）返回错误，THEN THE Task_List_Page SHALL 展示具体的错误信息

### 需求 4：呼叫列表页

**用户故事：** 作为呼叫中心管理员，我希望能够查看某个任务下的所有通话记录，并对记录进行筛选、排序、重呼和备注操作，以便监控呼叫执行情况并处理异常记录。

#### 验收标准

1. WHEN 用户进入呼叫列表页时，THE Call_List_Page SHALL 在顶部展示面包屑导航，包含「< 返回」按钮和当前任务名称 + 状态标签，以及任务基本信息（总数数量、Agent、创建人、关联策略）
2. THE Call_List_Page SHALL 在面包屑下方展示统计卡片栏，显示以下指标（各带图标和颜色区分）：已接听、待呼叫、呼叫中、拨号中、未接听、呼叫失败
3. THE Call_List_Page SHALL 在统计卡片右侧展示操作按钮：「继续任务」（恢复/开始任务）和「批量任务」（批量重呼）
4. THE Call_List_Page SHALL 调用 `POST /call_record/filter` 接口，使用当前任务的 `task_id` 获取通话记录列表，并以表格形式展示以下列：手机号（支持排序 ↕）、姓名、呼叫状态（彩色标签）、呼叫失败原因、通话时长（支持排序 ↕）、呼叫时间（支持排序 ↕）、通话摘要、导（导出）、备注、操作（会话、重呼、备注）
5. THE Call_List_Page SHALL 支持分页加载，每页默认展示 50 条数据，页码从 1 开始
6. THE Call_List_Page SHALL 提供以下筛选条件：手机号（下拉 + 文本输入，模糊匹配）、搜索客户（文本输入，模糊匹配）、是否呼叫（下拉筛选）、最近呼叫（时间范围）、呼叫状态（多选下拉）
7. THE Call_List_Page SHALL 在表格右上角提供齿轮设置图标，用于自定义表格列的显示/隐藏
8. THE Call_List_Page SHALL 支持以下列排序方式（点击列头切换升序/降序）：手机号排序、通话时长排序、呼叫时间排序，每次仅支持单列排序
9. WHEN 用户修改筛选条件或排序方式后，THE Call_List_Page SHALL 重新调用 `POST /call_record/filter` 接口获取数据，并将页码重置为第 1 页
10. WHEN 用户点击某条记录操作列的「重呼」按钮时，THE Call_List_Page SHALL 调用 `POST /call_record/recall` 接口对该记录发起重呼
11. WHEN 用户点击「批量任务」按钮时，THE Call_List_Page SHALL 展示确认弹窗说明将对所有可重呼记录（状态为 unanswered、voicemail、failed）发起重呼，确认后调用 `POST /call_record/batch_recall` 接口，并在完成后展示重呼结果（总数、可重呼数、成功数、失败数）
12. WHEN 用户点击某条记录操作列的「备注」按钮时，THE Call_List_Page SHALL 展示备注输入弹窗，用户输入内容后调用 `POST /call_record/remark` 接口保存备注
13. THE Call_List_Page SHALL 在备注列中展示已有备注内容，支持查看备注详情（包含备注内容、备注人和备注时间）
14. WHEN 用户点击某条记录操作列的「会话」按钮时，THE Call_List_Page SHALL 导航至该通话的会话详情页（使用 conversation_id）
15. IF 重呼或备注接口返回错误，THEN THE Call_List_Page SHALL 展示具体的错误信息

### 需求 5：人工巡航页

**用户故事：** 作为呼叫中心管理员，我希望能够实时监控在线坐席的通话情况，并在必要时进行人工介入、监听或挂断操作，以便保障通话质量和客户体验。

#### 验收标准

1. WHEN 用户进入人工巡航页时，THE Human_Cruise_Page SHALL 在左上角展示「< 人工巡航」返回按钮，点击后返回任务列表页
2. THE Human_Cruise_Page SHALL 在右上角展示控制栏，包含：AI坐席数调节器（-/数字/+ 按钮）、「应急介入」按钮、Agent 筛选下拉、「暂停任务」按钮（调用 `POST /call_task/pause`）、「拒头任务」按钮
3. THE Human_Cruise_Page SHALL 以卡片网格布局（2列）展示当前在线坐席的实时通话，每个卡片包含：
   - 卡片头部：Agent 名称 + 绿色在线状态圆点 + 用户名
   - 卡片内容：实时聊天对话气泡（左侧用户消息、右侧 Agent 回复），通过 WebSocket（`/human_agent/agent_event`）接收实时消息
   - 卡片底部操作按钮：「人工介入」（蓝色，调用 `/human_agent/user_route`）、「监听」（灰色）、「挂断」（红色）
4. THE Human_Cruise_Page SHALL 调用 `GET /human_agent/user/list` 接口获取在线坐席列表，并根据 `bot_users` 字段按 Agent 分组展示
5. WHEN 用户点击某个卡片的「人工介入」按钮时，THE Human_Cruise_Page SHALL 调用 `POST /human_agent/user_route` 接口将该通话转接给人工坐席
6. IF 人工介入接口返回错误，THEN THE Human_Cruise_Page SHALL 展示具体的错误信息

### 需求 6：页面路由与导航

**用户故事：** 作为用户，我希望呼叫中心模块的页面路由结构清晰，导航流畅，以便快速访问各个功能页面。

#### 验收标准

1. THE Call_Center_System SHALL 在 `(commonLayout)` 布局组下注册呼叫中心模块的路由
2. THE Call_Center_System SHALL 在 `CommonLayout` 的 `SideMenu` 中新增「呼叫中心」菜单项（带图标），位于现有「智能体」和「知识库」菜单项之后
3. THE Call_Center_System SHALL 将策略列表页和任务列表页作为呼叫中心的一级页面，通过页面顶部 Tab 切换（「策略列表」/「任务列表」），默认展示策略列表
4. THE Call_Center_System SHALL 将呼叫列表页作为任务的子页面，路由中包含 `task_id` 参数（如 `/call-center/task/[taskId]/records`）
5. THE Call_Center_System SHALL 将人工巡航页作为任务的子页面（如 `/call-center/task/[taskId]/cruise`）
6. WHEN 用户在呼叫列表页时，THE Call_Center_System SHALL 在顶部展示面包屑导航，包含「< 返回」按钮返回任务列表
7. WHEN 用户在人工巡航页时，THE Call_Center_System SHALL 在左上角展示「< 人工巡航」返回按钮返回任务列表

### 需求 7：国际化支持

**用户故事：** 作为用户，我希望呼叫中心模块支持多语言切换，以便不同语言的用户都能正常使用。

#### 验收标准

1. THE Call_Center_System SHALL 使用项目现有的 i18next 国际化框架，为呼叫中心模块的所有用户可见文本提供全部 5 种语言的翻译（en-US、zh-CN、zh-HK、vi-VN、ms-MY），翻译文件命名为 `call-center.ts`，放置在各语言目录下（如 `src/i18n/zh-CN/call-center.ts`）
2. THE Call_Center_System SHALL 在 `src/i18n/i18n-config.ts` 的 `loadLangResources` 函数中注册呼叫中心翻译模块（如 `callCenter: require('./${lang}/call-center').default`），使其可通过 `t('callCenter.xxx')` 访问
3. THE Call_Center_System SHALL 对所有表格列标题、按钮文本、表单标签、状态标签、Tab 标签、统计卡片标题、提示信息和错误信息使用 i18n 翻译键

### 需求 8：Zustand 状态管理

**用户故事：** 作为开发者，我希望呼叫中心模块使用 Zustand 进行状态管理，以便在组件间共享数据并保持状态一致性。

#### 验收标准

1. THE Store_Layer SHALL 在 `src/stores/callCenter.ts` 中创建呼叫中心 Zustand Store（使用 `devtools` 中间件，与现有 `stores/app.ts` 保持一致），管理以下状态：当前策略列表数据及分页信息、当前任务列表数据及分页和筛选条件、任务统计数据（各状态计数）、当前呼叫记录列表数据及分页和筛选/排序条件、呼叫记录统计数据（各状态计数）、当前在线坐席列表数据、多步骤表单的步骤状态和临时数据
2. THE Store_Layer SHALL 在 Store 中封装数据获取 action，调用 Service_Layer 中对应的 API 方法，并将响应数据更新到 Store 状态中；页面组件也可使用项目现有的 `useRequest` Hook（基于 ahooks）进行数据请求
3. THE Store_Layer SHALL 管理加载状态（loading），在数据请求期间将对应的 loading 状态设置为 true，请求完成后设置为 false
4. WHEN 用户执行创建、编辑、删除或状态变更操作成功后，THE Store_Layer SHALL 自动刷新对应的列表数据和统计数据
