#!/usr/bin/env node
/**
 * v2 冒烟测试（v2.5.0 镜像架构）— 验证 v2 页面/静态模块树/本地 API + WS 直连 v1
 *
 * 新架构要点：
 * - v2 首页 = v1 chat.html + 注入 /static/enhance.js
 * - /static/** 由共用模块注册表原样镜像 v1（零改动）
 * - /api/** 由共用 api-router 本地处理（同域 Cookie 生效，不再 fallback）
 * - WS 无法跨 worker 升级 → v1 客户端经 enhance.js 把 state.hostname 指到 v1，直连 v1
 *
 * 用法：node scripts/v2-smoke-test.mjs
 * 测试账号：ClaudeTest / 12345678
 */
import WebSocket from "ws";

const BASE_V1 = "https://chat.liuxiyu.cn";
const BASE_V2 = "https://chatnew.liuxiyu.cn";
const USERNAME = "ClaudeTest";
const PASSWORD = "12345678";
const TEST_ROOM = "v2-smoke-" + Date.now();

async function fetchJson(url, options = {}) {
  let lastErr;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, {
        ...options,
        headers: { "Content-Type": "application/json", ...options.headers },
      });
      const text = await res.text();
      try {
        return { status: res.status, json: JSON.parse(text), text };
      } catch {
        return { status: res.status, json: null, text };
      }
    } catch (e) {
      lastErr = e;
      if (i < 2) await new Promise((r) => setTimeout(r, 1500)); // 网络抖动重试
    }
  }
  throw lastErr;
}

let passed = 0;
let total = 0;
async function test(name, fn) {
  total++;
  try {
    await fn();
    passed++;
    console.log(`  ✅ ${name}`);
  } catch (e) {
    console.log(`  ❌ ${name}: ${e.message}`);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function main() {
  console.log("=== v2 Smoke Test（v2.5.0 镜像架构）===");
  console.log(`Room: ${TEST_ROOM}\n`);

  // 1. v2 首页：v1 chat.html + 注入 enhance.js
  await test("v2 首页 = v1 聊天页 + 增强注入", async () => {
    const r = await fetchJson(`${BASE_V2}/`);
    assert(r.status === 200, `HTTP ${r.status}`);
    assert(r.text.includes("/static/chat/main.js"), "缺少 v1 入口 main.js");
    assert(r.text.includes("/static/enhance.js"), "缺少 v2 增强注入");
    assert(r.text.includes("chatlog"), "缺少 v1 DOM 结构");
  });

  // 2. v2 静态模块树（共用注册表镜像）
  for (const [path, ct] of [
    ["/static/chat/main.js", "javascript"],
    ["/static/chat/state.js", "javascript"],
    ["/static/chat/websocket.js", "javascript"],
    ["/static/chat/renderers.js", "javascript"],
    ["/static/chat/vendor/vue.js", "javascript"],
    ["/static/chat/style.css", "css"],
    ["/static/enhance.js", "javascript"],
  ]) {
    await test(`v2 静态 ${path}`, async () => {
      const res = await fetch(BASE_V2 + path);
      const body = await res.text();
      assert(res.status === 200, `HTTP ${res.status}`);
      assert((res.headers.get("content-type") || "").includes(ct), "Content-Type 不对");
      assert(body.length > 100, "内容过短");
    });
  }

  // 3. enhance.js 内容：hostname 指向 v1
  await test("enhance.js 把 WS 指向 v1", async () => {
    const r = await fetchJson(`${BASE_V2}/static/enhance.js`);
    assert(r.text.includes('state.hostname'), "缺少 hostname 覆盖");
    assert(r.text.includes("chat.liuxiyu.cn"), "未指向 v1 域名");
  });

  // 4. v2 本地 API 登录（不再 fallback v1）
  let token = "";
  await test("v2 本地 /api/login", async () => {
    const r = await fetchJson(`${BASE_V2}/api/login`, {
      method: "POST",
      body: JSON.stringify({ name: USERNAME, password: PASSWORD }),
    });
    assert(r.status === 200, `HTTP ${r.status}: ${r.text.slice(0, 100)}`);
    assert(r.json?.ok, "登录未 ok: " + r.text.slice(0, 100));
    token = r.json.token;
    assert(token, "无 token");
  });

  // 5. v2 房间列表（共享 registry）
  await test("v2 本地 /api/rooms/list", async () => {
    const r = await fetchJson(`${BASE_V2}/api/rooms/list`);
    assert(r.status === 200, `HTTP ${r.status}`);
    assert(Array.isArray(r.json) || typeof r.json === "object", "非结构化数据");
  });

  // 6. v1 建私房（POST /api/room 无 name → 64 位新 id）→ v2 读历史（DO 共享，v2 本地 API）
  await test("v1 创建私房 → v2 读 /messages", async () => {
    const c = await fetchJson(`${BASE_V1}/api/room`, { method: "POST" });
    assert(c.status === 200 && /^[0-9a-f]{64}$/.test(c.text.trim()), "v1 建房失败: " + c.text);
    const roomId = c.text.trim();
    const m = await fetchJson(`${BASE_V2}/api/room/${roomId}/messages?limit=5`);
    assert(m.status === 200, `v2 读历史 HTTP ${m.status}`);
    assert(Array.isArray(m.json), "v2 历史非数组");
  });

  // 7. v2 域 WS 端点：新架构下应 400（跨 worker 无法升级，引导直连 v1）
  await test("v2 /websocket 返回 400 提示", async () => {
    const res = await fetch(`${BASE_V2}/api/room/${encodeURIComponent(TEST_ROOM)}/websocket`);
    assert(res.status === 400, `HTTP ${res.status}（预期 400）`);
  });

  // 8. 直连 v1 WS 端到端（v1 客户端走的新链路：token 共享 + 数据共享）
  await test("v1 域名 WS 收发（v2 token 直连）", async () => {
    const ws = new WebSocket(`wss://${new URL(BASE_V1).host}/api/room/${encodeURIComponent(TEST_ROOM)}/websocket`, {
      headers: { Cookie: `token=${token}` },
    });
    const ready = await new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error("WS 连接超时")), 10000);
      ws.on("open", () => {
        clearTimeout(t);
        resolve();
      });
      ws.on("error", (e) => {
        clearTimeout(t);
        reject(e);
      });
    });
    // v1 协议：首条消息注册 {name, token}，message 需注册后再发
    ws.send(JSON.stringify({ name: USERNAME, token }));
    await new Promise((r) => setTimeout(r, 1500));
    ws.send(JSON.stringify({ message: "v2smoke-hi" }));
    // 收广播回显
    const echoed = await new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(new Error("未收到消息广播")), 8000);
      ws.on("message", (data) => {
        try {
          const m = JSON.parse(String(data));
          if (m.message === "v2smoke-hi") {
            clearTimeout(t);
            resolve(m);
          }
        } catch {}
      });
    });
    assert(echoed, "无回显");
    ws.close();
    void ready;
  });

  // 9. v1 回读 v2 链路发的消息（双向共享）
  await test("v1 读历史含 v2 链路消息", async () => {
    await new Promise((r) => setTimeout(r, 500));
    const m = await fetchJson(`${BASE_V1}/api/room/${encodeURIComponent(TEST_ROOM)}/messages?limit=5`);
    const msgs = Array.isArray(m.json) ? m.json : [];
    assert(msgs.some((x) => x.message === "v2smoke-hi"), "v1 历史未见消息");
  });

  console.log(`\n=== 结果: ${passed}/${total} 通过 ===`);
  process.exit(passed === total ? 0 : 1);
}

main().catch((e) => {
  console.error("Fatal:", e);
  process.exit(1);
});
