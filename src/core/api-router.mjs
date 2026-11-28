// 共用 API 路由分发 — v1 (src/index.mjs) 与 v2 (src/v2/index.mjs) 共用
// /api/<action>/... 全端点；webhook 限频 Map 为每 worker 实例内存级（多实例不共享，防单实例刷屏）

import { handleAuth } from "../api/auth.mjs";
import { handleRooms } from "../api/rooms.mjs";
import { handleLottery } from "../api/lottery.mjs";
import { handlePoints } from "../api/points.mjs";
import { handleShop } from "../api/shop.mjs";
import { handleTasks } from "../api/tasks.mjs";
import { handleRecall } from "../api/recall.mjs";
import { handleAdmin } from "../api/admin.mjs";
import { handlePreview } from "../api/preview.mjs";
import { handleArchive } from "../api/archive.mjs";
import { handleRedeemApi } from "../api/redeem.mjs";
import { handleGame } from "../api/game.mjs";
import { handleHacknetApi } from "../api/hacknet.mjs";
import { handleSeasonApi } from "../api/season.mjs";
import { handleHonorApi } from "../api/honor.mjs";
import { handleMarket } from "../api/market.mjs";
import { handleOauthApi } from "../api/oauth.mjs";
import { handleRelation } from "../api/relation.mjs";

// ============ API 路由分发 ============

// 🔗 通用 Webhook 入站限频（内存级缓解，多实例不共享，防单实例刷屏）
const webhookRate = new Map();

/**
 * API 路由分发（/api/<action>/... → 对应 api 模块处理器）
 * @param {string[]} apiPath API 路径段（不含 "api" 前缀，如 ["rooms", "list"]）
 * @param {Request} request 原始请求
 * @param {import("./types.js").Env} env Worker 环境
 * @returns {Promise<Response>}
 */
export async function handleApi(apiPath, request, env) {
  switch (apiPath[0]) {
    case "rooms":
    case "room":
      return handleRooms(apiPath, request, env);

    case "lottery":
      return handleLottery(apiPath, request, env);

    case "points":
      return handlePoints(apiPath, request, env);

    case "checkin": {
      let rid = env.registry.idFromName("global");
      let stub = env.registry.get(rid);
      if (request.method === "POST") {
        let body = await request.json();
        let name = body.name || "";
        let token = body.token || "";
        // 验证 token，防止冒名签到
        let authCheck = await stub.fetch(
          new URL(
            "https://dummy-url/user-check-auth?name=" + encodeURIComponent(name) + "&token=" + encodeURIComponent(token)
          )
        );
        let authData = await authCheck.json();
        if (!authData.authenticated) {
          return new Response(JSON.stringify({ error: "请先登录" }), {
            status: 403,
            headers: { "Content-Type": "application/json" },
          });
        }
        // 🔒 安全修复（E4）：携带来源 IP 供签到按 IP 限频
        let ip = request.headers.get("CF-Connecting-IP") || "";
        let r = await stub.fetch(
          "https://dummy-url/points/checkin?name=" + encodeURIComponent(name) + "&ip=" + encodeURIComponent(ip)
        );
        return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json" } });
      }
      return new Response("未找到", { status: 404 });
    }

    case "shop":
      return handleShop(apiPath, request, env);

    case "tasks":
      return handleTasks(apiPath, request, env);

    case "register":
    case "login":
    case "logout":
    case "check-auth":
    case "user-sessions":
      return handleAuth(apiPath, request, env);

    case "recall":
      return handleRecall(apiPath, request, env);

    case "admin":
      return handleAdmin(apiPath, request, env);

    case "preview":
      return handlePreview(apiPath, request, env);

    case "archive":
      return handleArchive(apiPath, request, env);

    case "redeem":
      return handleRedeemApi(apiPath, request, env);

    case "game":
      return handleGame(apiPath, request, env);

    case "hn":
      return handleHacknetApi(apiPath, request, env);

    case "season":
      return handleSeasonApi(apiPath, request, env);

    case "honor":
      return handleHonorApi(apiPath, request, env);

    case "market":
      return handleMarket(apiPath, request, env);

    case "oauth":
      return handleOauthApi(apiPath, request, env);

    case "rel":
      return handleRelation(apiPath, request, env);

    // 🔗 通用 Webhook 入站：POST /api/webhook/<room>?secret=xxx&channel=xxx
    // body: {content, sender?, channel?}；secret 也可放 X-Webhook-Secret header
    case "webhook": {
      let url = new URL(request.url);
      let roomName = apiPath[1];
      if (!roomName)
        return new Response(JSON.stringify({ error: "缺少房间名" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      if (request.method !== "POST")
        return new Response(JSON.stringify({ error: "请使用POST" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      let rid = env.registry.idFromName("global");
      let stub = env.registry.get(rid);
      // 🔒 安全修复（F1）：优先从请求头取 secret，query 仅作兼容降级（前端已不再拼接 ?secret= URL）
      let secret = request.headers.get("X-Webhook-Secret") || url.searchParams.get("secret") || "";
      // 校验房间 webhook secret（常量时间比较在 registry 层）
      let verify = await stub.fetch(new URL("https://dummy-url/room/webhook-verify"), {
        method: "POST",
        body: JSON.stringify({ room: roomName, secret }),
        headers: { "Content-Type": "application/json" },
      });
      let vd;
      try {
        vd = await verify.json();
      } catch (e) {
        vd = {};
      }
      if (!vd.ok)
        return new Response(JSON.stringify({ error: vd.error || "Webhook校验失败" }), {
          status: 403,
          headers: { "Content-Type": "application/json" },
        });
      // 解析 body（🔒 F3：先解析成功再记限频，非法 body 直接返回、不写限频标记，防合法 secret+非法 body 阻塞该房间 5 秒）
      let body;
      try {
        body = await request.json();
      } catch (e) {
        return new Response(JSON.stringify({ error: "请求体不是合法JSON" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }
      // 限频：每房间每 5 秒 1 条（标记在 body 成功解析后才设置）
      let now = Date.now();
      // 🔒 F3：惰性清理超过 60 秒的限频条目，防 webhookRate Map 无限增长
      for (let [k, t] of webhookRate) {
        if (now - t > 60000) webhookRate.delete(k);
      }
      if (now - (webhookRate.get(roomName) || 0) < 5000) {
        return new Response(JSON.stringify({ error: "发送过于频繁，请5秒后再试" }), {
          status: 429,
          headers: { "Content-Type": "application/json" },
        });
      }
      webhookRate.set(roomName, now);
      let content = (body.content === undefined ? "" : String(body.content)).slice(0, 500);
      if (!content.trim())
        return new Response(JSON.stringify({ error: "缺少消息内容" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      let sender = (body.sender === undefined ? "Webhook" : String(body.sender)).slice(0, 30);
      let channel = (body.channel === undefined ? "" : String(body.channel)).slice(0, 24);
      // 转发到房间 DO（仿 admin send-message 链路）
      let roomId;
      if (roomName.match(/^[0-9a-f]{64}$/)) roomId = env.rooms.idFromString(roomName);
      else if (roomName.length <= 32) roomId = env.rooms.idFromName(roomName);
      else
        return new Response(JSON.stringify({ error: "无效房间名" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      let roomStub = env.rooms.get(roomId);
      let doUrl =
        "https://dummy-url/broadcast-message?text=" +
        encodeURIComponent(content) +
        "&sender=" +
        encodeURIComponent(sender) +
        "&webhook=1";
      if (channel) doUrl += "&channel=" + encodeURIComponent(channel);
      let r = await roomStub.fetch(new URL(doUrl));
      return new Response(await r.text(), { status: r.status });
    }

    case "emoji": {
      let rid = env.registry.idFromName("global");
      let stub = env.registry.get(rid);
      if (apiPath[1] === "list") {
        let r = await stub.fetch("https://dummy-url/emoji/list");
        return new Response(await r.text(), { headers: { "Content-Type": "application/json" } });
      }
      return new Response("未找到", { status: 404 });
    }

    case "mute-status": {
      let rid = env.registry.idFromName("global");
      let stub = env.registry.get(rid);
      let url = new URL(request.url);
      let name = url.searchParams.get("name") || "";
      let r = await stub.fetch("https://dummy-url/mute-status?name=" + encodeURIComponent(name));
      return new Response(await r.text(), { headers: { "Content-Type": "application/json" } });
    }

    case "translate": {
      if (request.method !== "POST") return new Response(JSON.stringify({ error: "请使用POST" }), { status: 405 });
      try {
        let body = await request.json();
        let text = (body.text || "").trim();
        if (!text) return new Response(JSON.stringify({ error: "请提供要翻译的文本" }), { status: 400 });
        // 🔒 安全修复（LD1）：要求登录（token 认证），堵死游客无认证刷付费 AI 翻译
        let name = body.name || "";
        let token = body.token || "";
        let rid = env.registry.idFromName("global");
        let stub = env.registry.get(rid);
        let authCheck = await stub.fetch(
          new URL(
            "https://dummy-url/user-check-auth?name=" + encodeURIComponent(name) + "&token=" + encodeURIComponent(token)
          )
        );
        let authData = await authCheck.json();
        if (!authData.authenticated) {
          return new Response(JSON.stringify({ error: "请先登录后使用翻译" }), {
            status: 403,
            headers: { "Content-Type": "application/json" },
          });
        }
        // 🔒 安全修复（LD1）：目标语言白名单，防 target 参数注入系统提示
        const LANG_WHITELIST = [
          "中文",
          "英语",
          "English",
          "日语",
          "韩语",
          "法语",
          "德语",
          "西班牙语",
          "俄语",
          "阿拉伯语",
          "葡萄牙语",
          "意大利语",
          "泰语",
          "越南语",
          "en",
          "zh",
          "ja",
          "ko",
          "fr",
          "de",
          "es",
          "ru",
          "ar",
          "pt",
          "it",
          "th",
          "vi",
        ];
        let targetLang = String(body.target || "中文");
        if (!LANG_WHITELIST.includes(targetLang)) targetLang = "中文";
        let resp = await fetch((env.AI_BASE_URL || "https://api.deepseek.com") + "/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + (env.AI_API_KEY || ""),
          },
          body: JSON.stringify({
            model: env.AI_MODEL || "deepseek-chat",
            messages: [
              {
                role: "system",
                content: "你是一个翻译助手。请将以下消息翻译成" + targetLang + "。只返回翻译结果，不要解释。",
              },
              { role: "user", content: text },
            ],
            max_tokens: 1000,
          }),
        });
        // 🔒 安全修复（LD1）：错误脱敏，不向调用者回显上游 AI 服务错误体
        if (!resp.ok) throw new Error("翻译服务暂时不可用");
        let data = await resp.json();
        let translated = data.choices?.[0]?.message?.content || "翻译失败";
        return new Response(JSON.stringify({ original: text, translated, target: targetLang }), {
          headers: { "Content-Type": "application/json" },
        });
      } catch (e) {
        return new Response(JSON.stringify({ error: "翻译失败，请稍后再试" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    case "user": {
      let url = new URL(request.url); // 🔒 修复: handleApi 作用域无 url, 补定义防 ReferenceError → 用户主页500
      let rid = env.registry.idFromName("global");
      let stub = env.registry.get(rid);
      // v1.46 修改密码：转发 registry /user-password（body 透传 name/token/oldPassword/newPassword）
      if (apiPath[1] === "password" && request.method === "POST") {
        let body = await request.json();
        let r = await stub.fetch(new URL("https://dummy-url/user-password"), {
          method: "POST",
          body: JSON.stringify(body),
          headers: { "Content-Type": "application/json" },
        });
        return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json" } });
      }
      let name = url.searchParams.get("name");
      if (!name) return new Response(JSON.stringify({ error: "no name" }), { status: 400 });

      if (apiPath[1] === "profile") {
        let r = await stub.fetch(new URL("https://dummy-url/user-profile?name=" + encodeURIComponent(name)));
        return new Response(await r.text(), { headers: { "Content-Type": "application/json" } });
      }
      if (apiPath[1] === "achievements") {
        let token = url.searchParams.get("token") || "";
        let r = await stub.fetch(
          new URL(
            "https://dummy-url/user/achievements?name=" +
              encodeURIComponent(name) +
              "&token=" +
              encodeURIComponent(token)
          )
        );
        return new Response(await r.text(), { headers: { "Content-Type": "application/json" } });
      }
      if (apiPath[1] === "avatar" && request.method === "POST") {
        let body = await request.json();
        let token = body.token || "";
        // 验证 token
        let authCheck = await stub.fetch(
          new URL(
            "https://dummy-url/user-check-auth?name=" + encodeURIComponent(name) + "&token=" + encodeURIComponent(token)
          )
        );
        let authData = await authCheck.json();
        if (!authData.authenticated) {
          return new Response(JSON.stringify({ error: "请先登录" }), {
            status: 403,
            headers: { "Content-Type": "application/json" },
          });
        }
        let r = await stub.fetch("https://dummy-url/user-avatar?name=" + encodeURIComponent(name), {
          method: "POST",
          body: JSON.stringify(body),
          headers: { "Content-Type": "application/json" },
        });
        return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json" } });
      }
      if (apiPath[1] === "bio" && request.method === "POST") {
        let body = await request.json();
        let token = body.token || "";
        // 验证 token
        let authCheck = await stub.fetch(
          new URL(
            "https://dummy-url/user-check-auth?name=" + encodeURIComponent(name) + "&token=" + encodeURIComponent(token)
          )
        );
        let authData = await authCheck.json();
        if (!authData.authenticated) {
          return new Response(JSON.stringify({ error: "请先登录" }), {
            status: 403,
            headers: { "Content-Type": "application/json" },
          });
        }
        let r = await stub.fetch("https://dummy-url/user-bio?name=" + encodeURIComponent(name), {
          method: "POST",
          body: JSON.stringify(body),
          headers: { "Content-Type": "application/json" },
        });
        return new Response(await r.text(), { status: r.status, headers: { "Content-Type": "application/json" } });
      }
      return new Response("未找到", { status: 404 });
    }

    default:
      return new Response("未找到", { status: 404 });
  }
}
