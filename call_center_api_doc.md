# 呼叫中心接口文档

> 版本：v1.0  
> 更新时间：2026-04-20  
> 基础路径：所有接口均需携带 JWT 鉴权头

---

## 通用说明

### 认证方式

所有接口（除特殊标注外）均需在请求头中携带：

| Header | 说明 |
|--------|------|
| `jwt` | 用户登录后获取的 JWT Token |
| `reqid` | 请求ID（可选，若不传则自动生成，会在响应头中返回） |

### 通用响应格式

```json
{
  "code": 0,
  "message": "success",
  "data": { ... }
}
```

---

## 一、呼叫任务模块（Call Task）

> 对应前端页面：呼叫中心 → 任务列表

### 1.1 创建呼叫任务

**接口路径：** `POST /call_task`

**请求头：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| jwt | string | 是 | 用户JWT |
| reqid | string | 否 | 请求ID |

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| task_name | string | 是 | 任务名称 |
| bot_id | string | 是 | Agent ID |
| team_id | string | 是 | 团队ID |
| group_id | string | 是 | 组织ID |
| task_type | string | 是 | 任务类型：`inbound`（呼入）/ `outbound`（呼出）|
| call_task_type | string | 否 | 呼叫任务类型：`task`（任务）/ `strategy`（策略），默认 `task` |
| quality_model_id | string | 否 | AI质检模型ID |
| summary_model_id | string | 否 | AI摘要模型ID |
| line_config | object | 是 | 线路配置，见下方结构 |
| priority | string | 否 | 优先级：`normal`（正常）/ `high`（优先），默认 `normal` |
| config | object | 否 | 任务配置（含重呼策略），见下方结构 |
| outbound_time_config | object | 否 | 外呼时间配置，见下方结构 |
| forbidden_time_config | object | 否 | 禁呼时间配置，见下方结构 |
| task_list_bucket | string | 否 | 任务名单存储桶（上传文件后获得） |
| task_list_object_name | string | 否 | 任务名单对象名称（上传文件后获得） |
| task_list_name | string | 否 | 任务名单原文件名 |
| external_task_list_id | string | 否 | 外部任务名单ID |

**line_config 结构：**

```json
{
  "lines": [
    {
      "line_id": "string",
      "line_name": "string",
      "phone_number": "string",
      "provider": "string",
      "quota": 10
    }
  ]
}
```

**config 结构（重呼策略）：**

```json
{
  "retry_config": {
    "first_retry_interval": "15minutes",
    "second_retry_interval": "30minutes",
    "third_retry_interval": "1hour"
  }
}
```

> retry_interval 可选值：`15minutes` / `30minutes` / `1hour` / `2hours` / `nextday`

**outbound_time_config 结构：**

```json
{
  "time_slots": [
    {
      "date": "2026-03-18",
      "start_time": "09:00",
      "end_time": "18:00"
    }
  ],
  "call_time_config": "string"
}
```

**forbidden_time_config 结构：** 同 `outbound_time_config`

**响应体：** 返回 `CallTaskInfo` 对象（见 1.3）

---

### 1.2 获取呼叫任务详情

**接口路径：** `GET /call_task`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 任务ID |

**响应体：** 返回 `CallTaskInfo` 对象（见 1.3）

---

### 1.3 CallTaskInfo 数据结构

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 任务ID |
| task_name | string | 任务名称 |
| bot_id | string | Agent ID |
| bot_name | string | Agent 名称 |
| team_id | string | 团队ID |
| group_id | string | 组织ID |
| task_type | string | 任务类型：`inbound`/`outbound` |
| task_type_label | string | 任务类型标签：呼入/呼出 |
| call_task_type | string | 呼叫任务类型：`task`/`strategy` |
| call_task_type_label | string | 呼叫任务类型标签：任务/策略 |
| quality_model_id | string | AI质检模型ID |
| summary_model_id | string | AI摘要模型ID |
| line_config | object | 线路配置 |
| priority | string | 优先级：`normal`/`high` |
| priority_label | string | 优先级标签：正常/优先 |
| status | string | 任务状态（见下方枚举） |
| status_label | string | 任务状态标签 |
| total_count | int | 总任务数 |
| success_count | int | 成功数 |
| failed_count | int | 失败数 |
| start_time | string | 开始时间（ISO8601） |
| end_time | string | 结束时间（ISO8601） |
| call_date | string | 呼叫日期（ISO8601） |
| config | object | 任务配置 |
| outbound_time_config | object | 外呼时间配置 |
| forbidden_time_config | object | 禁呼时间配置 |
| task_list_name | string | 任务名单文件名 |
| external_task_list_id | string | 外部任务名单ID |
| created_by | string | 创建人ID |
| created_by_name | string | 创建人名称 |
| created_time | string | 创建时间 |
| updated_by | string | 更新人ID |
| updated_time | string | 更新时间 |

**任务状态枚举：**

| 值 | 标签 | 说明 |
|----|------|------|
| pending | 待开始 | 创建后未开始执行 |
| running | 执行中 | 任务执行中 |
| paused | 暂停中 | 执行中任务被暂停 |
| completed | 执行完成 | 全部任务执行完成 |
| failed | 执行失败 | 全部任务执行失败 |
| partial | 部分失败 | 部分成功部分失败 |
| terminated | 已结束 | 任务开始后被终止 |

---

### 1.4 更新呼叫任务

**接口路径：** `PATCH /call_task`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 任务ID |
| task_name | string | 否 | 任务名称 |
| bot_id | string | 否 | Agent ID |
| team_id | string | 否 | 团队ID |
| group_id | string | 否 | 组织ID |
| task_type | string | 否 | 任务类型 |
| call_task_type | string | 否 | 呼叫任务类型 |
| quality_model_id | string | 否 | AI质检模型ID |
| summary_model_id | string | 否 | AI摘要模型ID |
| line_config | object | 否 | 线路配置 |
| priority | string | 否 | 优先级 |
| config | object | 否 | 任务配置 |
| outbound_time_config | object | 否 | 外呼时间配置 |
| forbidden_time_config | object | 否 | 禁呼时间配置 |
| task_list_bucket | string | 否 | 任务名单存储桶 |
| task_list_object_name | string | 否 | 任务名单对象名称 |
| task_list_name | string | 否 | 任务名单原文件名 |
| external_task_list_id | string | 否 | 外部任务名单ID |

**响应体：** 返回更新后的 `CallTaskInfo` 对象

---

### 1.5 删除呼叫任务

**接口路径：** `DELETE /call_task`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 任务ID |

**响应体：** 空

---

### 1.6 获取呼叫任务列表

**接口路径：** `GET /call_task/list`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| team_id | string | 是 | 团队ID |
| group_id | string | 是 | 组织ID |
| limit | int | 否 | 每页数量，默认20 |
| offset | int | 否 | 偏移量，默认0 |

**响应体：**

```json
{
  "total": 376,
  "list": [ CallTaskInfo, ... ]
}
```

---

### 1.7 搜索呼叫任务

**接口路径：** `GET /call_task/search`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| team_id | string | 是 | 团队ID |
| group_id | string | 是 | 组织ID |
| key_word | string | 否 | 搜索关键词（模糊匹配任务名称） |
| limit | int | 否 | 每页数量 |
| offset | int | 否 | 偏移量 |

**响应体：** 同 1.6

---

### 1.8 开始呼叫任务

**接口路径：** `POST /call_task/start`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 任务ID |

**响应体：** 返回更新后的 `CallTaskInfo` 对象

---

### 1.9 暂停呼叫任务

**接口路径：** `POST /call_task/pause`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 任务ID |

**响应体：** 返回更新后的 `CallTaskInfo` 对象

---

### 1.10 恢复呼叫任务

**接口路径：** `POST /call_task/resume`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 任务ID |

**响应体：** 返回更新后的 `CallTaskInfo` 对象

---

### 1.11 终止呼叫任务

**接口路径：** `POST /call_task/terminate`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 任务ID |

**响应体：** 返回更新后的 `CallTaskInfo` 对象

---

### 1.12 上传任务名单文件

**接口路径：** `POST /call_task/upload_task_list`

**请求类型：** `multipart/form-data`

**请求参数：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| task_list_file | file | 是 | 任务名单文件（.xlsx 或 .csv，最大10MB） |

**响应体：**

```json
{
  "task_list_bucket": "string",
  "task_list_object_name": "string",
  "task_list_name": "string"
}
```

---

### 1.13 下载任务名单模板

**接口路径：** `GET /call_task/download_template`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| bot_id | string | 是 | Agent ID |

**响应：** 二进制文件流（application/octet-stream）

---

### 1.14 检查 Agent 是否被占用

**接口路径：** `GET /call_task/bot`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| bot_id | string | 是 | Agent ID |

**响应体：**

```json
{
  "is_occupied": true
}
```

> `is_occupied` 为 `true` 表示该 Agent 已有未完成/未终止的任务，不可再创建新任务。

---

### 1.15 获取外部任务名单列表

**接口路径：** `GET /call_task/external_task_list`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| team_id | string | 是 | 团队ID |
| group_id | string | 是 | 组织ID |

**响应体：**

```json
{
  "total": 10,
  "list": [
    {
      "list_id": "string",
      "list_name": "string",
      "source_system": "string",
      "total_count": 100,
      "created_time": "string",
      "updated_time": "string"
    }
  ]
}
```

---

### 1.16 获取质检模型服务列表

**接口路径：** `GET /call_task/quality_model_services`

**响应体：**

```json
{
  "list": [
    {
      "tenant_id": "string",
      "tenant_name": "string",
      "description": "string"
    }
  ]
}
```

---

### 1.17 获取摘要模型服务列表

**接口路径：** `GET /call_task/summary_model_services`

**响应体：** 同 1.16

---

## 二、通话记录模块（Call Record）

> 对应前端页面：呼叫中心 → 任务列表 → 呼叫列表

### 2.1 筛选通话记录

**接口路径：** `POST /call_record/filter`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| group_id | string | 是 | 组织ID |
| team_id | string | 是 | 团队ID |
| task_id | string | 是 | 任务ID |
| phone_number | string | 否 | 手机号（模糊匹配） |
| customer_name | string | 否 | 客户姓名（模糊匹配） |
| start_time | string | 否 | 最早呼叫时间（格式：YYYY-MM-DD HH:MM:SS） |
| end_time | string | 否 | 最迟呼叫时间（格式：YYYY-MM-DD HH:MM:SS） |
| status_list | []string | 否 | 通话状态列表，见状态枚举 |
| human_intervention | string | 否 | 人工介入筛选：`是` / `否` |
| call_duration_sort | int | 否 | 通话时长排序：`1`升序 / `-1`降序 / `0`不排序 |
| call_start_time_sort | int | 否 | 通话开始时间排序：`1`升序 / `-1`降序 / `0`不排序 |
| recall_reservation_time_sort | int | 否 | 预约回电时间排序：`1`升序 / `-1`降序 / `0`不排序 |
| phone_number_sort | int | 否 | 手机号排序：`1`升序 / `-1`降序 / `0`不排序 |
| page | int | 是 | 页码，最小值1 |
| page_size | int | 是 | 每页数量，范围1-100 |

**响应体：**

```json
{
  "list": [ CallRecordItem, ... ],
  "total": 59,
  "page": 1,
  "page_size": 50
}
```

**CallRecordItem 数据结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 记录ID |
| task_id | string | 任务ID |
| task_name | string | 任务名称 |
| customer_phone | string | 客户手机号 |
| customer_name | string | 客户姓名 |
| expect_call_time | string | 期望呼叫时间 |
| status | string | 通话状态（见枚举） |
| fail_reason | string | 失败原因 |
| call_start_time | string | 通话开始时间 |
| call_end_time | string | 通话结束时间 |
| call_duration | int | 通话时长（秒） |
| recall_reservation | string | 是否预约回电：`Y`/`N` |
| recall_reservation_time | string | 预约回电时间 |
| summary_content | object | 通话摘要内容（见下方结构） |
| human_intervention | string | 是否人工介入：`是`/`否` |
| remarks | []object | 备注列表（见下方结构） |
| conversation_id | string | 会话ID |
| conversation_name | string | 会话名称 |
| created_time | string | 创建时间 |
| updated_time | string | 更新时间 |

**通话状态枚举：**

| 值 | 说明 |
|----|------|
| pending | 待呼叫 |
| calling | 呼叫中 |
| answered | 已接听 |
| ended | 已结束 |
| unanswered | 未接听 |
| voicemail | 语音信箱 |
| failed | 呼叫失败 |

**summary_content 结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| human_intervention | string | 人工介入：是/否 |
| intervention_reasons | []string | 介入原因列表 |
| risk_points | []string | 风险点列表 |
| can_repay_normally | string | 是否能正常还款：是/否/未明确 |
| repayment_difficulty_reason | string | 还款困难原因 |
| promised_monthly_repayment | string | 承诺每月还款金额 |
| receivable_amount | string | 应收款金额 |
| receivable_repayment_period | string | 应收款回款期限 |
| self_answered | string | 本人接听：是/否 |
| repayment_willingness | string | 还款意愿：是/否/未明确 |
| plan_application | string | 方案申请：申请/不申请 |
| business_status | string | 经营状态 |
| main_business | string | 主营业务 |
| emergency_contact | string | 紧急联系人 |
| emergency_contact_phone | string | 紧急联系人电话 |
| business_address | string | 经营地址 |
| company_business_status | string | 公司经营情况 |
| company_investment_plan | string | 企业投资计划 |
| company_debt_situation | string | 企业负债情况 |
| company_litigation_situation | string | 企业涉诉情况 |
| repayment_ability | string | 还款能力 |
| special_situation | string | 特殊情况 |
| information_repair | string | 信息修复 |

**remarks 单项结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| remark | string | 备注内容 |
| remark_user | string | 备注用户ID |
| remark_username | string | 备注用户名 |
| remark_time | string | 备注时间（ISO8601） |

---

### 2.2 重呼（单条）

**接口路径：** `POST /call_record/recall`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| group_id | string | 是 | 组织ID |
| team_id | string | 是 | 团队ID |
| record_id | string | 是 | 通话记录ID |

**响应体：**

```json
{
  "success": true,
  "message": "string",
  "new_record_id": "string"
}
```

---

### 2.3 批量重呼

**接口路径：** `POST /call_record/batch_recall`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| group_id | string | 是 | 组织ID |
| team_id | string | 是 | 团队ID |
| task_id | string | 是 | 任务ID（对该任务下所有可重呼记录批量重呼） |

> 可重呼状态：`unanswered`（未接听）、`voicemail`（语音信箱）、`failed`（呼叫失败）

**响应体：**

```json
{
  "success": true,
  "message": "string",
  "total_records": 59,
  "recallable_count": 16,
  "success_count": 16,
  "failed_count": 0,
  "new_record_ids": ["string"],
  "failed_record_ids": ["string"]
}
```

---

### 2.4 删除通话记录

**接口路径：** `POST /call_record/delete`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| group_id | string | 是 | 组织ID |
| team_id | string | 是 | 团队ID |
| record_id | string | 是 | 通话记录ID |

> 注意：已开始（呼叫中/已接听/未接听/语音信箱/失败）的记录不可删除。

**响应体：**

```json
{
  "success": true,
  "message": "string"
}
```

---

### 2.5 添加备注

**接口路径：** `POST /call_record/remark`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| group_id | string | 是 | 组织ID |
| team_id | string | 是 | 团队ID |
| record_id | string | 是 | 通话记录ID |
| remark | string | 是 | 备注内容 |

**响应体：**

```json
{
  "success": true,
  "message": "string"
}
```

---

### 2.6 获取呼叫策略列表

**接口路径：** `GET /call_record/strategy_list`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| group_name | string | 是 | 组织名称 |
| team_name | string | 是 | 团队名称 |

**响应体：**

```json
{
  "strategy_list": [
    {
      "strategy_id": "string",
      "strategy_name": "string",
      "time_slots_enable": [
        {
          "date": "string",
          "start_time": "string",
          "end_time": "string"
        }
      ],
      "created_time": "string"
    }
  ]
}
```

---

## 三、语音线路模块（Voice Line）

> 对应前端页面：策略/任务创建时的线路配置

### 3.1 添加语音线路

**接口路径：** `POST /voice/line/add`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 线路名称 |
| api_url | string | 是 | 线路API地址 |
| api_user | string | 是 | API用户名 |
| api_token | string | 否 | API Token |
| max_concurrent_count | int | 是 | 最大并发数 |
| ani_pool_id | string | 是 | 主叫号码池ID |
| ani_group_id | string | 是 | 主叫号码组ID |

**响应体：**

```json
{ "id": "string" }
```

---

### 3.2 获取语音线路列表（分页）

**接口路径：** `GET /voice/line/list`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| limit | int | 否 | 每页数量 |
| offset | int | 否 | 偏移量 |

**响应体：**

```json
{
  "total": 10,
  "voice_lines": [ VoiceLine, ... ]
}
```

---

### 3.3 获取全部语音线路

**接口路径：** `GET /voice/line/all`

**响应体：**

```json
{
  "voice_lines": [ VoiceLine, ... ]
}
```

**VoiceLine 数据结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| name | string | 线路名称 |
| api_url | string | 线路API地址 |
| api_user | string | API用户名 |
| api_token | string | API Token |
| max_concurrent_count | int | 最大并发数 |
| ani_pool_id | string | 主叫号码池ID |
| ani_group_id | string | 主叫号码组ID |
| enabled | int | 是否启用：1启用/0禁用 |
| quota_used | int | 已使用配额 |

---

### 3.4 更新语音线路

**接口路径：** `POST /voice/line/update`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 线路名称（作为唯一标识） |
| api_url | string | 否 | 线路API地址 |
| api_user | string | 否 | API用户名 |
| api_token | string | 否 | API Token |
| max_concurrent_count | int | 否 | 最大并发数 |
| ani_pool_id | string | 否 | 主叫号码池ID |
| ani_group_id | string | 否 | 主叫号码组ID |
| enabled | int | 否 | 是否启用：1/0 |

**响应体：** 空

---

### 3.5 删除语音线路

**接口路径：** `POST /voice/line/delete`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 线路名称 |

**响应体：** 空

---

### 3.6 保存组织线路配额

**接口路径：** `POST /voice/line/group/save`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| group_id | string | 是 | 组织ID |
| team_id | string | 是 | 团队ID |
| line_infos | []object | 是 | 线路配额列表 |

**line_infos 单项结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| name | string | 线路名称 |
| quota | int | 分配配额（最大并发数） |

**响应体：** 空

---

### 3.7 获取组织线路配额列表

**接口路径：** `GET /voice/line/group/list`

**响应体：**

```json
{
  "line_groups": [
    {
      "group_id": "string",
      "group_name": "string",
      "team_id": "string",
      "team_name": "string",
      "line_infos": [
        { "name": "string", "quota": 10 }
      ]
    }
  ]
}
```

---

### 3.8 查询指定组织的线路配额

**接口路径：** `GET /voice/line/group/quota`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| group_id | string | 是 | 组织ID |
| team_id | string | 是 | 团队ID |

**响应体：**

```json
{
  "line_infos": [
    { "name": "string", "quota": 10 }
  ]
}
```

---

### 3.9 语音试听

**接口路径：** `POST /voice/listen`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| model_id | string | 是 | TTS模型ID |
| voice_id | string | 是 | 音色ID |
| text | string | 是 | 试听文本 |
| sample_rate | int | 是 | 采样率 |
| volume | int | 否 | 音量 |
| speech_rate | int | 否 | 语速 |
| language | string | 否 | 语言：`中文普通话`/`English`/`粤语` |

**响应：** 二进制音频流（application/octet-stream）

---

## 四、人工坐席模块（Human Agent）

> 对应前端页面：任务列表 → 人工巡航（坐席监控、人工介入、监听、挂断）

### 4.1 坐席登录

**接口路径：** `POST /human_agent/login`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| email | string | 是 | 坐席邮箱（AES128-GCM加密后Base64编码，或设置not_encrypted=true） |
| pwd | string | 是 | 坐席密码（同上加密方式） |
| not_encrypted | bool | 否 | 是否明文传输，默认false |

> 加密方式：`base64_encode(AES128_GCM(text, key))`，key = `YearMonthDayHour` + salt

**响应体：**

```json
{ "jwt": "string" }
```

---

### 4.2 坐席登出

**接口路径：** `POST /human_agent/logout`

**响应体：**

```json
{ "success": true }
```

---

### 4.3 获取坐席信息

**接口路径：** `GET /human_agent/info`

**响应体：**

```json
{
  "list": [ HumanAgentInfo, ... ]
}
```

---

### 4.4 获取坐席列表

**接口路径：** `GET /human_agent/list`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| group_id | string | 是 | 组织ID |
| team_id | string | 是 | 团队ID |
| bot_id | string | 否 | Agent ID（过滤） |

**响应体：**

```json
{ "list": [ HumanAgentInfo, ... ] }
```

**HumanAgentInfo 数据结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| user_id | string | 坐席用户ID |
| user_name | string | 坐席用户名 |
| user_email | string | 坐席邮箱 |
| user_phone | string | 坐席手机号 |
| group_id | string | 组织ID |
| team_id | string | 团队ID |
| bot_id | string | 绑定的Agent ID |
| bot_name | string | 绑定的Agent名称 |
| role | string | 角色：`admin`/`agent` |
| status | string | 状态：`0`启用/`1`禁用 |
| permission | string | 权限 |
| created_time | string | 创建时间 |

---

### 4.5 添加坐席成员

**接口路径：** `POST /human_agent/add_member`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| group_id | string | 是 | 组织ID |
| team_id | string | 是 | 团队ID |
| user_email | string | 是 | 坐席邮箱 |
| role | string | 是 | 角色：`admin`/`agent` |
| bot_id | string | 否 | Agent ID（兼容旧版） |
| bot_ids | []string | 否 | Agent ID列表 |

**响应体：**

```json
{ "success": true }
```

---

### 4.6 删除坐席成员

**接口路径：** `POST /human_agent/delete_member`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| team_id | string | 是 | 团队ID |
| bot_id | string | 是 | Agent ID |
| user_emails | []string | 是 | 坐席邮箱列表 |
| group_id | string | 否 | 组织ID |
| roles | []string | 否 | 角色列表（与user_emails一一对应，为空则删除所有角色） |

**响应体：**

```json
{ "success": true }
```

---

### 4.7 修改坐席状态

**接口路径：** `POST /human_agent/change_status`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| team_id | string | 是 | 团队ID |
| bot_id | string | 是 | Agent ID |
| user_email | string | 是 | 坐席邮箱 |
| status | string | 是 | 状态：`0`启用/`1`禁用 |
| group_id | string | 否 | 组织ID |

**响应体：**

```json
{ "success": true }
```

---

### 4.8 设置坐席工作状态

**接口路径：** `POST /human_agent/set_work_status`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 是 | 工作状态：`at_work`（在岗）/`at_break`（休息） |

**响应体：**

```json
{ "success": true }
```

---

### 4.9 坐席事件 WebSocket

**接口路径：** `GET /human_agent/agent_event`（WebSocket 协议）

**连接参数（通过 WebSocket 首帧 params 事件传入）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| jwt | string | 是 | 坐席JWT |
| reqid | string | 否 | 请求ID |

**事件类型（服务端推送）：**

| event | 说明 | data 结构 |
|-------|------|-----------|
| heartbeat | 心跳 | - |
| message | 新消息 | HumanAgentMsgMessage |
| user_enter | 用户进入服务 | - |
| user_exit | 用户离开服务 | - |
| stop_conversation | 停止会话 | StopConversation |

**StopConversation 结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| user_id | string | 用户ID |
| conversation_id | string | 会话ID |
| bot_id | string | Agent ID |

**HumanAgentMsgMessage 结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| message_id | string | 消息ID |
| message | string | 消息内容 |
| group_id | string | 组织ID |
| team_id | string | 团队ID |
| bot_id | string | Agent ID |
| bot_name | string | Agent名称 |
| end_user_id | string | 终端用户ID |
| end_user_name | string | 终端用户名 |
| conversation_id | string | 会话ID |
| retriever_resources | string | 检索资源 |
| created_time | string | 创建时间 |

---

### 4.10 用户事件 WebSocket

**接口路径：** `GET /human_agent/user_event`（WebSocket 协议）

**连接参数（通过 WebSocket 首帧 params 事件传入）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| jwt | string | 是 | 用户JWT |
| bot_id | string | 是 | Agent ID |
| reqid | string | 否 | 请求ID |

---

### 4.11 用户路由（转人工）

**接口路径：** `POST /human_agent/user_route`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| bot_id | string | 是 | Agent ID |
| conversation_id | string | 否 | 会话ID |

**响应体：**

```json
{ "success": true }
```

---

### 4.12 查询用户路由状态

**接口路径：** `POST /human_agent/user_status`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| bot_id | string | 是 | Agent ID |

**响应体：**

```json
{
  "is_routed": true,
  "human_agent_id": "string"
}
```

---

### 4.13 获取在线坐席列表

**接口路径：** `GET /human_agent/user/list`

**响应体：**

```json
{
  "list": [ HumanAgentUserInfo, ... ],
  "bot_users": {
    "bot_id_1": [ HumanAgentUserInfo, ... ]
  }
}
```

**HumanAgentUserInfo 结构：**

| 字段 | 类型 | 说明 |
|------|------|------|
| bot_id | string | Agent ID |
| bot_name | string | Agent名称 |
| user_id | string | 坐席用户ID |
| user_name | string | 坐席用户名 |
| last_heartbeat_time | string | 最后心跳时间 |

---

### 4.14 获取人工会话历史

**接口路径：** `GET /human_agent/chat_history`

**请求参数（Query）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| bot_id | string | 是 | Agent ID |
| user_id | string | 是 | 用户ID |
| limit | int | 否 | 最大返回数，默认10 |
| offset | int | 否 | 偏移量，默认0 |

**响应体：**

```json
{
  "total": 100,
  "list": [ ChatHistoryItem, ... ]
}
```

---

### 4.15 消息反馈

**接口路径：** `POST /human_agent/message/feedbacks`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 消息ID |
| rating | string | 否 | 评分：`like`/`dislike` |

**响应体：**

```json
{ "success": true }
```

---

### 4.16 会话反馈

**接口路径：** `POST /human_agent/conversation/feedbacks`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 会话ID |
| stars | int | 否 | 星级评分：1-5 |
| feedback | string | 否 | 文字反馈 |

**响应体：**

```json
{ "success": true }
```

---

## 五、MASA 对接模块

> MASA 为外部呼叫中心系统，以下接口用于与 MASA 系统进行数据同步对接。
>
> **鉴权方式：** MASA 接口不使用 JWT，使用固定 `Authorization` 密钥（在服务端 `inter.authorization` 配置项中设置）。
>
> 请求头示例：
> ```
> Authorization: sk_jfewewuriow345jkljljkjll322
> ```

### 5.1 获取呼叫策略列表（MASA同步）

**接口路径：** `POST /masa/sync/12202684`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| group_name | string | 是 | 组织名称 |
| team_name | string | 是 | 团队名称 |

**响应体：**

```json
{
  "strategy_list": [
    {
      "strategy_id": "string",
      "strategy_name": "string",
      "time_slots_enable": [
        { "date": "string", "start_time": "string", "end_time": "string" }
      ],
      "created_time": "string"
    }
  ]
}
```

---

### 5.2 创建呼叫任务（MASA同步）

**接口路径：** `POST /masa/sync/12202686`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| strategy_id | string | 是 | 策略ID |
| task_name | string | 是 | 任务名称 |
| call_date | string | 是 | 呼叫日期 |
| total_num | int | 是 | 总任务数 |
| file_id | string | 是 | 名单文件ID |
| file_hash | string | 是 | 名单文件Hash |
| notify_id | string | 是 | 通知ID |

**响应体：**

```json
{
  "task_id": "string",
  "task_name": "string"
}
```

---

### 5.3 查询任务状态（MASA同步）

**接口路径：** `POST /masa/sync/12202688`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| task_id | string | 是 | 任务ID |

**响应体：**

```json
{
  "task_id": "string",
  "task_name": "string",
  "status": "string",
  "total_count": 100,
  "success_count": 80,
  "failed_count": 20
}
```

---

### 5.4 更新任务状态（MASA同步）

**接口路径：** `POST /masa/sync/12202690`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| task_id | string | 是 | 任务ID |
| new_status | string | 是 | 新状态值 |

**响应体：**

```json
{
  "task_id": "string",
  "status": "string"
}
```

---

### 5.5 获取通话记录列表（MASA同步）

**接口路径：** `POST /masa/sync/12202692`

**请求体（JSON）：**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| task_id | string | 是 | 任务ID |
| limit | int | 是 | 每页数量 |
| offset | int | 是 | 偏移量 |

**响应体：**

```json
{
  "total_num": 100,
  "record_list": [
    {
      "task_id": "string",
      "task_name": "string",
      "strategy_id": "string",
      "strategy_name": "string",
      "status": "string",
      "fail_reason": "string",
      "retry_idx": 0,
      "cust_name": "string",
      "cust_phone": "string",
      "call_id": "string",
      "cust_id": "string",
      "call_start_time": "string",
      "call_end_time": "string",
      "call_duration": 0,
      "recall_reservation": "Y",
      "recall_reservation_time": "string",
      "recall_record_id": "string",
      "call_text_file": "string",
      "call_voice_file": "string",
      "summary_lite": "string",
      "summary_all": "string"
    }
  ]
}
```

---

## 附录

### A. 接口总览

| 模块 | 接口路径 | 方法 | 说明 |
|------|----------|------|------|
| 呼叫任务 | /call_task | POST | 创建任务 |
| 呼叫任务 | /call_task | GET | 获取任务详情 |
| 呼叫任务 | /call_task | PATCH | 更新任务 |
| 呼叫任务 | /call_task | DELETE | 删除任务 |
| 呼叫任务 | /call_task/list | GET | 任务列表 |
| 呼叫任务 | /call_task/search | GET | 搜索任务 |
| 呼叫任务 | /call_task/start | POST | 开始任务 |
| 呼叫任务 | /call_task/pause | POST | 暂停任务 |
| 呼叫任务 | /call_task/resume | POST | 恢复任务 |
| 呼叫任务 | /call_task/terminate | POST | 终止任务 |
| 呼叫任务 | /call_task/upload_task_list | POST | 上传名单 |
| 呼叫任务 | /call_task/download_template | GET | 下载模板 |
| 呼叫任务 | /call_task/bot | GET | 检查Agent占用 |
| 呼叫任务 | /call_task/external_task_list | GET | 外部名单列表 |
| 呼叫任务 | /call_task/quality_model_services | GET | 质检模型列表 |
| 呼叫任务 | /call_task/summary_model_services | GET | 摘要模型列表 |
| 通话记录 | /call_record/filter | POST | 筛选通话记录 |
| 通话记录 | /call_record/recall | POST | 单条重呼 |
| 通话记录 | /call_record/batch_recall | POST | 批量重呼 |
| 通话记录 | /call_record/delete | POST | 删除记录 |
| 通话记录 | /call_record/remark | POST | 添加备注 |
| 通话记录 | /call_record/strategy_list | GET | 策略列表 |
| 语音线路 | /voice/line/add | POST | 添加线路 |
| 语音线路 | /voice/line/list | GET | 线路列表（分页） |
| 语音线路 | /voice/line/all | GET | 全部线路 |
| 语音线路 | /voice/line/update | POST | 更新线路 |
| 语音线路 | /voice/line/delete | POST | 删除线路 |
| 语音线路 | /voice/line/group/save | POST | 保存组织配额 |
| 语音线路 | /voice/line/group/list | GET | 组织配额列表 |
| 语音线路 | /voice/line/group/quota | GET | 查询组织配额 |
| 语音线路 | /voice/listen | POST | 语音试听 |
| 人工坐席 | /human_agent/login | POST | 坐席登录 |
| 人工坐席 | /human_agent/logout | POST | 坐席登出 |
| 人工坐席 | /human_agent/info | GET | 坐席信息 |
| 人工坐席 | /human_agent/list | GET | 坐席列表 |
| 人工坐席 | /human_agent/add_member | POST | 添加坐席 |
| 人工坐席 | /human_agent/delete_member | POST | 删除坐席 |
| 人工坐席 | /human_agent/change_status | POST | 修改坐席状态 |
| 人工坐席 | /human_agent/set_work_status | POST | 设置工作状态 |
| 人工坐席 | /human_agent/agent_event | GET(WS) | 坐席事件推送 |
| 人工坐席 | /human_agent/user_event | GET(WS) | 用户事件推送 |
| 人工坐席 | /human_agent/user_route | POST | 用户转人工 |
| 人工坐席 | /human_agent/user_status | POST | 查询路由状态 |
| 人工坐席 | /human_agent/user/list | GET | 在线坐席列表 |
| 人工坐席 | /human_agent/chat_history | GET | 会话历史 |
| 人工坐席 | /human_agent/message/feedbacks | POST | 消息反馈 |
| 人工坐席 | /human_agent/conversation/feedbacks | POST | 会话反馈 |
| MASA对接 | /masa/sync/12202684 | POST | 获取策略列表 |
| MASA对接 | /masa/sync/12202686 | POST | 创建任务 |
| MASA对接 | /masa/sync/12202688 | POST | 查询任务状态 |
| MASA对接 | /masa/sync/12202690 | POST | 更新任务状态 |
| MASA对接 | /masa/sync/12202692 | POST | 获取通话记录 |

### B. 前端页面与接口对应关系

| 前端页面 | 涉及接口 |
|----------|----------|
| 呼叫中心 → 策略列表 | /call_task/list、/call_task（CRUD）、/call_task/quality_model_services、/call_task/summary_model_services、/voice/line/group/quota |
| 呼叫中心 → 任务列表 | /call_task/list、/call_task（CRUD）、/call_task/start、/call_task/pause、/call_task/resume、/call_task/terminate、/call_task/upload_task_list、/call_task/download_template |
| 任务列表 → 呼叫列表 | /call_record/filter、/call_record/recall、/call_record/batch_recall、/call_record/delete、/call_record/remark |
| 任务列表 → 人工巡航 | /human_agent/list、/human_agent/user/list、/human_agent/set_work_status |

### C. 数据库表说明

| 表名 | 说明 |
|------|------|
| call_task | 呼叫任务表 |
| phone_call_record | 通话记录表 |
| voice_line | 语音线路表 |
| voice_line_group | 组织线路配额表 |
| human_agent | 人工坐席表 |
| human_agent_conversation | 人工坐席会话表 |
| human_agent_message | 人工坐席消息表 |
