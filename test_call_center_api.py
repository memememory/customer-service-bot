"""
呼叫中心接口测试脚本
基于 plans/call_center_api_doc.md
"""
import requests
import json
import urllib3

urllib3.disable_warnings()

BASE_URL = "https://120.92.88.223"
JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJrZWZ1Ml8wIiwic3ViIjoidXIxZDNkZGU3ZmVtMGRlN2FlNmU2bW8xcm5iNXVzcHVqMiIsImV4cCI6MTc3OTI0MTI1NywibmJmIjoxNzc2NjQ1NjU3LCJpYXQiOjE3NzY2NDU2NTcsInBheWxvYWQiOnsidXNlcl9pZCI6InVyMWQzZGRlN2ZlbTBkZTdhZTZlNm1vMXJuYjV1c3B1ajIiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20gIiwibmFtZSI6ImRhbWFvIiwiZXhwIjoxNzc5MjQxMjU3LCJpc3N1ZWRfYXQiOjE3NzY2NDU2NTcsImNsaWVudF9zaWduIjoiIiwidHAiOiIifX0.Meqi1mKiYA2F9JwrkG2pQ3fTzkRQN7kHz_MC-2S6DPU"
TEAM_ID = "pt1d3dde7fem0de7ae6e7afsfnb72vagij"
GROUP_ID = "system_group_id"

HEADERS = {"jwt": JWT, "content-type": "application/json"}
MASA_HEADERS = {"Authorization": "sk_jfewewuriow345jkljljkjll322", "content-type": "application/json"}

# 运行时保存创建的资源ID，供后续接口使用
state = {
    "task_id": None,
    "record_id": None,
    "bot_id": None,
}

results = []


def req(method, path, desc, **kwargs):
    url = BASE_URL + path
    kwargs.setdefault("headers", HEADERS)
    kwargs["verify"] = False
    try:
        r = requests.request(method, url, **kwargs)
        ok = r.status_code < 400
        try:
            body = r.json()
        except Exception:
            body = r.text[:200]
        status = "✅ PASS" if ok else "❌ FAIL"
        results.append({"desc": desc, "method": method, "path": path, "status_code": r.status_code, "ok": ok, "body": body})
        print(f"{status} [{r.status_code}] {method} {path}  # {desc}")
        print(f"       响应: {json.dumps(body, ensure_ascii=False)[:500]}")
        # GoFrame 统一响应格式：{"code":0,"message":"","data":{...}}
        # 返回 data 字段内容，方便调用方直接使用
        if ok and isinstance(body, dict) and "data" in body:
            return body["data"]
        return body if ok else None
    except Exception as e:
        results.append({"desc": desc, "method": method, "path": path, "status_code": 0, "ok": False, "body": str(e)})
        print(f"❌ ERR  [---] {method} {path}  # {desc}: {e}")
        return None


# ─────────────────────────────────────────────
# 一、呼叫任务模块
# ─────────────────────────────────────────────

def test_call_task():
    print("\n=== 一、呼叫任务模块 ===")

    # 1.16 质检模型列表（无依赖，先查）
    req("GET", "/api/call_task/quality_model_services", "1.16 质检模型列表")

    # 1.17 摘要模型列表
    req("GET", "/api/call_task/summary_model_services", "1.17 摘要模型列表")

    # 1.6 任务列表
    data = req("GET", "/api/call_task/list", "1.6 任务列表",
               params={"team_id": TEAM_ID, "group_id": GROUP_ID, "limit": 5, "offset": 0})
    if data and data.get("list"):
        state["task_id"] = data["list"][0]["id"]
        state["bot_id"] = data["list"][0].get("bot_id")
        print(f"       获取到 task_id={state['task_id']}")

    # 1.7 搜索任务
    req("GET", "/api/call_task/search", "1.7 搜索任务",
        params={"team_id": TEAM_ID, "group_id": GROUP_ID, "key_word": "", "limit": 5, "offset": 0})

    # 1.14 检查Agent占用
    if state["bot_id"]:
        req("GET", "/api/call_task/bot", "1.14 检查Agent占用",
            params={"bot_id": state["bot_id"]})

    # 1.15 外部任务名单列表
    req("GET", "/api/call_task/external_task_list", "1.15 外部任务名单列表",
        params={"team_id": TEAM_ID, "group_id": GROUP_ID})

    # 1.13 下载任务名单模板
    if state["bot_id"]:
        req("GET", "/api/call_task/download_template", "1.13 下载任务名单模板",
            params={"bot_id": state["bot_id"]})

    # 1.1 创建呼叫任务
    create_body = {
        "task_name": "测试任务_auto",
        "bot_id": state["bot_id"] or "test_bot_id",
        "team_id": TEAM_ID,
        "group_id": GROUP_ID,
        "task_type": "outbound",
        "call_task_type": "task",
        "line_config": {"lines": []},
        "priority": "normal",
    }
    created = req("POST", "/api/call_task", "1.1 创建呼叫任务", json=create_body)
    new_task_id = None
    if created and created.get("id"):
        new_task_id = created["id"]
        if not state["task_id"]:
            state["task_id"] = new_task_id
        print(f"       新建 task_id={new_task_id}")

    # 1.2 获取任务详情
    tid = new_task_id or state["task_id"]
    if tid:
        req("GET", "/api/call_task", "1.2 获取任务详情", params={"id": tid})

    # 1.4 更新任务
    if new_task_id:
        req("PATCH", "/api/call_task", "1.4 更新任务",
            json={"id": new_task_id, "task_name": "测试任务_auto_updated"})

    # 1.8 开始任务（仅对新建任务操作，避免影响生产）
    if new_task_id:
        req("POST", "/api/call_task/start", "1.8 开始任务", json={"id": new_task_id})

    # 1.9 暂停任务
    if new_task_id:
        req("POST", "/api/call_task/pause", "1.9 暂停任务", json={"id": new_task_id})

    # 1.10 恢复任务
    if new_task_id:
        req("POST", "/api/call_task/resume", "1.10 恢复任务", json={"id": new_task_id})

    # 1.11 终止任务
    if new_task_id:
        req("POST", "/api/call_task/terminate", "1.11 终止任务", json={"id": new_task_id})

    # 1.5 删除任务（最后删除）
    if new_task_id:
        req("DELETE", "/api/call_task", "1.5 删除任务", params={"id": new_task_id})


# ─────────────────────────────────────────────
# 二、通话记录模块
# ─────────────────────────────────────────────

def test_call_record():
    print("\n=== 二、通话记录模块 ===")

    if not state["task_id"]:
        print("  跳过（无可用 task_id）")
        return

    # 2.1 筛选通话记录
    filter_body = {
        "group_id": GROUP_ID,
        "team_id": TEAM_ID,
        "task_id": state["task_id"],
        "page": 1,
        "page_size": 10,
    }
    data = req("POST", "/api/call_record/filter", "2.1 筛选通话记录", json=filter_body)
    if data and data.get("list"):
        state["record_id"] = data["list"][0]["id"]
        print(f"       获取到 record_id={state['record_id']}")

    # 2.6 获取呼叫策略列表
    req("GET", "/api/call_record/strategy_list", "2.6 获取呼叫策略列表",
        params={"group_name": "system_group", "team_name": "test_team"})

    if not state["record_id"]:
        print("  跳过后续（无可用 record_id）")
        return

    # 2.5 添加备注
    req("POST", "/api/call_record/remark", "2.5 添加备注",
        json={"group_id": GROUP_ID, "team_id": TEAM_ID,
              "record_id": state["record_id"], "remark": "自动测试备注"})

    # 2.2 单条重呼
    req("POST", "/api/call_record/recall", "2.2 单条重呼",
        json={"group_id": GROUP_ID, "team_id": TEAM_ID, "record_id": state["record_id"]})

    # 2.3 批量重呼
    req("POST", "/api/call_record/batch_recall", "2.3 批量重呼",
        json={"group_id": GROUP_ID, "team_id": TEAM_ID, "task_id": state["task_id"]})

    # 2.4 删除通话记录（仅 pending 状态可删，可能失败）
    req("POST", "/api/call_record/delete", "2.4 删除通话记录",
        json={"group_id": GROUP_ID, "team_id": TEAM_ID, "record_id": state["record_id"]})


# ─────────────────────────────────────────────
# 三、语音线路模块
# ─────────────────────────────────────────────

def test_voice_line():
    print("\n=== 三、语音线路模块 ===")

    # 3.2 线路列表（分页）
    req("GET", "/api/voice/line/list", "3.2 线路列表（分页）",
        params={"limit": 10, "offset": 0})

    # 3.3 全部线路
    req("GET", "/api/voice/line/all", "3.3 全部线路")

    # 3.7 组织线路配额列表
    req("GET", "/api/voice/line/group/list", "3.7 组织线路配额列表")

    # 3.8 查询指定组织线路配额
    req("GET", "/api/voice/line/group/quota", "3.8 查询指定组织线路配额",
        params={"group_id": GROUP_ID, "team_id": TEAM_ID})

    # 3.1 添加语音线路（测试用）
    line_name = "test_line_auto"
    added = req("POST", "/api/voice/line/add", "3.1 添加语音线路",
                json={"name": line_name, "api_url": "http://test.example.com",
                      "api_user": "testuser", "max_concurrent_count": 5,
                      "ani_pool_id": "pool1", "ani_group_id": "group1"})

    # 3.4 更新语音线路
    req("POST", "/api/voice/line/update", "3.4 更新语音线路",
        json={"name": line_name, "max_concurrent_count": 10, "enabled": 1})

    # 3.6 保存组织线路配额
    req("POST", "/api/voice/line/group/save", "3.6 保存组织线路配额",
        json={"group_id": GROUP_ID, "team_id": TEAM_ID,
              "line_infos": [{"name": line_name, "quota": 3}]})

    # 3.5 删除语音线路
    req("POST", "/api/voice/line/delete", "3.5 删除语音线路",
        json={"name": line_name})


# ─────────────────────────────────────────────
# 四、人工坐席模块
# ─────────────────────────────────────────────

def test_human_agent():
    print("\n=== 四、人工坐席模块 ===")

    # 4.1 坐席登录
    login_data = req("POST", "/api/human_agent/login", "4.1 坐席登录",
                     json={"email": "test@example.com", "pwd": "test123", "not_encrypted": True})
    agent_jwt = None
    if login_data and login_data.get("jwt"):
        agent_jwt = login_data["jwt"]

    agent_headers = {"jwt": agent_jwt or JWT, "content-type": "application/json"}

    # 4.3 获取坐席信息
    req("GET", "/api/human_agent/info", "4.3 获取坐席信息", headers=agent_headers)

    # 4.4 获取坐席列表
    req("GET", "/api/human_agent/list", "4.4 获取坐席列表",
        headers=agent_headers,
        params={"group_id": GROUP_ID, "team_id": TEAM_ID})

    # 4.13 在线坐席列表
    req("GET", "/api/human_agent/user/list", "4.13 在线坐席列表", headers=agent_headers)

    # 4.8 设置坐席工作状态
    req("POST", "/api/human_agent/set_work_status", "4.8 设置坐席工作状态",
        headers=agent_headers, json={"status": "at_work"})

    # 4.5 添加坐席成员
    req("POST", "/api/human_agent/add_member", "4.5 添加坐席成员",
        headers=agent_headers,
        json={"group_id": GROUP_ID, "team_id": TEAM_ID,
              "user_email": "agent_test@example.com", "role": "agent",
              "bot_ids": [state["bot_id"]] if state["bot_id"] else []})

    # 4.7 修改坐席状态
    if state["bot_id"]:
        req("POST", "/api/human_agent/change_status", "4.7 修改坐席状态",
            headers=agent_headers,
            json={"team_id": TEAM_ID, "bot_id": state["bot_id"],
                  "user_email": "agent_test@example.com", "status": "0", "group_id": GROUP_ID})

    # 4.11 用户路由（转人工）
    if state["bot_id"]:
        req("POST", "/api/human_agent/user_route", "4.11 用户路由（转人工）",
            headers=agent_headers, json={"bot_id": state["bot_id"]})

    # 4.12 查询用户路由状态
    if state["bot_id"]:
        req("POST", "/api/human_agent/user_status", "4.12 查询用户路由状态",
            headers=agent_headers, json={"bot_id": state["bot_id"]})

    # 4.14 获取人工会话历史
    if state["bot_id"]:
        req("GET", "/api/human_agent/chat_history", "4.14 获取人工会话历史",
            headers=agent_headers,
            params={"bot_id": state["bot_id"], "user_id": "test_user", "limit": 10, "offset": 0})

    # 4.15 消息反馈
    req("POST", "/api/human_agent/message/feedbacks", "4.15 消息反馈",
        headers=agent_headers, json={"id": "test_msg_id", "rating": "like"})

    # 4.16 会话反馈
    req("POST", "/api/human_agent/conversation/feedbacks", "4.16 会话反馈",
        headers=agent_headers, json={"id": "test_conv_id", "stars": 5, "feedback": "自动测试"})

    # 4.6 删除坐席成员
    if state["bot_id"]:
        req("POST", "/api/human_agent/delete_member", "4.6 删除坐席成员",
            headers=agent_headers,
            json={"team_id": TEAM_ID, "bot_id": state["bot_id"],
                  "user_emails": ["agent_test@example.com"], "group_id": GROUP_ID})

    # 4.2 坐席登出
    req("POST", "/api/human_agent/logout", "4.2 坐席登出", headers=agent_headers)


# ─────────────────────────────────────────────
# 五、MASA 对接模块
# ─────────────────────────────────────────────

def test_masa():
    print("\n=== 五、MASA 对接模块 ===")

    # 5.1 获取呼叫策略列表
    data = req("POST", "/api/masa/sync/12202684", "5.1 获取呼叫策略列表",
               headers=MASA_HEADERS,
               json={"group_name": "system_group", "team_name": "test_team"})
    strategy_id = None
    if data and data.get("strategy_list"):
        strategy_id = data["strategy_list"][0].get("strategy_id")

    # 5.2 创建呼叫任务
    masa_task_id = None
    created = req("POST", "/api/masa/sync/12202686", "5.2 创建呼叫任务（MASA）",
                  headers=MASA_HEADERS,
                  json={"strategy_id": strategy_id or "test_strategy",
                        "task_name": "masa_test_task", "call_date": "2026-04-21",
                        "total_num": 10, "file_id": "file001",
                        "file_hash": "abc123", "notify_id": "notify001"})
    if created and created.get("task_id"):
        masa_task_id = created["task_id"]

    tid = masa_task_id or state["task_id"] or "test_task_id"

    # 5.3 查询任务状态
    req("POST", "/api/masa/sync/12202688", "5.3 查询任务状态（MASA）",
        headers=MASA_HEADERS, json={"task_id": tid})

    # 5.4 更新任务状态
    req("POST", "/api/masa/sync/12202690", "5.4 更新任务状态（MASA）",
        headers=MASA_HEADERS, json={"task_id": tid, "new_status": "running"})

    # 5.5 获取通话记录列表
    req("POST", "/api/masa/sync/12202692", "5.5 获取通话记录列表（MASA）",
        headers=MASA_HEADERS, json={"task_id": tid, "limit": 10, "offset": 0})


# ─────────────────────────────────────────────
# 汇总报告
# ─────────────────────────────────────────────

def print_summary():
    print("\n" + "=" * 60)
    print("测试汇总")
    print("=" * 60)
    total = len(results)
    passed = sum(1 for r in results if r["ok"])
    failed = total - passed
    print(f"总计: {total}  ✅通过: {passed}  ❌失败: {failed}")
    if failed:
        print("\n失败接口：")
        for r in results:
            if not r["ok"]:
                print(f"  [{r['status_code']}] {r['method']} {r['path']}  # {r['desc']}")
                print(f"       {json.dumps(r['body'], ensure_ascii=False)[:200]}")


if __name__ == "__main__":
    test_call_task()
    test_call_record()
    test_voice_line()
    test_human_agent()
    test_masa()
    print_summary()
