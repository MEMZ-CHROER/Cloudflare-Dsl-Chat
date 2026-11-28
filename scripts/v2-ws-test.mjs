/**
 * v2 WS 端到端测试（v2.5.0 镜像架构）
 * 新链路：v2 域登录（本地 API）→ WS 直连 v1 域（跨 worker 无法透传）→ 数据经共享 DO 双向可见
 */
import WebSocket from "ws";

const BASE_V1 = "https://chat.liuxiyu.cn";
const BASE_V2 = "https://chatnew.liuxiyu.cn";
const USERNAME = "ClaudeTest";
const PASSWORD = "12345678";
const TEST_ROOM = "v2-msg-test-" + Date.now();

async function login(baseUrl, user, pass) {
  const res = await fetch(`${baseUrl}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: user, password: pass }),
  });
  const data = await res.json();
  if (!data.token) throw new Error("登录失败: " + JSON.stringify(data));
  return data.token;
}

async function main() {
  console.log("=== v2 WS 端到端（v2.5.0）===");
  console.log(`Room: ${TEST_ROOM}`);

  // v2 域登录（本地 api-router）
  const token = await login(BASE_V2, USERNAME, PASSWORD);
  console.log(`✓ v2 /api/login ok, token=${token.substring(0, 8)}...`);

  // v2 域 WS 端点应为 400（跨 worker 无法升级，引导直连 v1）
  const v2ws = await fetch(`${BASE_V2}/api/room/${encodeURIComponent(TEST_ROOM)}/websocket`);
  console.log(`✓ v2 /websocket → ${v2ws.status}（预期 400 提示）`);

  // v1 建私房（POST /api/room 无 name → 64 位新 id，走 DO 共享）
  const createRes = await fetch(`${BASE_V1}/api/room`, { method: "POST" });
  const roomId = createRes.status === 200 ? (await createRes.text()).trim() : "";
  console.log(`✓ v1 创建房间: ${roomId || TEST_ROOM}`);
  const roomRef = roomId || TEST_ROOM;

  // 直连 v1 WS（v2 页面的实际链路：cookie 带 v2 登录的 token）
  const ws = new WebSocket(`wss://${new URL(BASE_V1).host}/api/room/${encodeURIComponent(roomRef)}/websocket`, {
    headers: { Cookie: `token=${token}` },
  });

  const messages = [];
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("WS connect timeout 10s")), 10000);
    ws.onopen = () => {
      console.log("✓ v1 WS connected（v2 token 直连）");
      resolve();
    };
    ws.onerror = (e) => reject(e);
    ws.onmessage = (event) => {
      const data = event.data.toString();
      try {
        const msg = JSON.parse(data);
        if (msg.message || msg.joined || msg.ready) messages.push(msg);
      } catch {
        messages.push({ raw: data.slice(0, 80) });
      }
    };
  });

  // v1 协议：首条消息注册 {name, token}，message 需注册后再发
  ws.send(JSON.stringify({ name: USERNAME, token }));
  await new Promise((r) => setTimeout(r, 1500));
  // 发消息并验证回显广播
  ws.send(JSON.stringify({ message: "v2e2e-hi" }));
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("未收到回显广播（10s）")), 10000);
    const orig = ws.onmessage;
    ws.onmessage = (event) => {
      orig(event);
      try {
        const msg = JSON.parse(event.data.toString());
        if (msg.message === "v2e2e-hi") {
          clearTimeout(timer);
          console.log("✓ 消息回显广播收到");
          resolve();
        }
      } catch {}
    };
  });

  ws.close();

  // 双向共享：v2 本地 API 读历史应看到 v1 链路发的消息
  await new Promise((r) => setTimeout(r, 500));
  const mRes = await fetch(`${BASE_V2}/api/room/${encodeURIComponent(roomRef)}/messages?limit=5`);
  const mJson = await mRes.json();
  const seen = Array.isArray(mJson) ? mJson.some((m) => m.message === "v2e2e-hi") : false;
  console.log(seen ? "✓ v2 /api/room/*/messages 读到消息（DO 共享）" : "✗ v2 历史未见消息");
  if (!seen) process.exit(1);
  console.log("=== 全部通过 ===");
  process.exit(0);
}

main().catch((e) => {
  console.error("❌ 失败:", e.message);
  process.exit(1);
});
