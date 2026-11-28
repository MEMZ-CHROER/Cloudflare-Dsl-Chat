// v2 worker 入口 — v1 前端全镜像（共用模块注册表）+ 共用 API 路由 + v2 增强注入
// 准则：v1 是下限基线，v2 用 override/enhance 做增强（见 ./enhance.js 与 *.override.mjs）
//
// 路由结构：
//   /  /index.html          → v1 chat.html + 注入 /static/enhance.js（v2 增强层）
//   /static/**              → 共用前端模块注册表（v1 前端树零改动镜像）+ v2 增强入口
//   /api/**                 → 共用 api-router（v1 全端点本地处理，同域 Cookie 生效）
//   其余                    → fallback v1（/changelog /archive /admin 等页面）
//
// WS 说明：v2 的 DO 经 script_name 借用 v1 实例（跨 worker），WebSocket 升级无法跨 worker
// 透传 → 客户端经 enhance.js 把 state.hostname 指到 v1 域名，实时连接直连 v1。
// 数据（DO 存储/registry）两站共享，鉴权 token 为 localStorage 明文，两站通用。

import V2_HTML from "../chat.html";
import {
  CHAT_MODULES,
  ADMIN_MODULES,
  CHAT_JS,
  ADMIN_JS,
  CHAT_STYLE,
  CHAT_GAME_STYLE,
  ALL_STYLES,
  ACRYLIC_THEME,
  THEME_SWITCH_JS,
} from "../core/frontend-modules.mjs";
import ENHANCE from "./enhance.js";
import { handleApi } from "../core/api-router.mjs";

// Re-export Durable Object 类供 wrangler 识别（实例在 v1 worker 创建，script_name 绑定）
export { ChatRoom } from "../core/chatroom.mjs";
export { RoomRegistry } from "../core/registry.mjs";
export { VersionArchive } from "../core/archive.mjs";
export { FileBucket } from "../core/filebucket.mjs";

const V1_HOST = "chat.liuxiyu.cn";

async function fallbackToV1(request) {
  const url = new URL(request.url);
  url.host = V1_HOST;
  url.protocol = "https:";
  const v1Req = new Request(url.toString(), {
    method: request.method,
    headers: request.headers,
    body: request.body,
    redirect: "manual",
  });
  return fetch(v1Req);
}

// 通用安全响应头（与 v1 secureResponse 对齐）
function secureHeaders(extra) {
  const headers = new Headers(extra?.headers);
  if (!headers.has("X-Content-Type-Options")) headers.set("X-Content-Type-Options", "nosniff");
  if (!headers.has("Referrer-Policy")) headers.set("Referrer-Policy", "same-origin");
  const ct = headers.get("Content-Type") || "";
  if (ct.includes("text/html") && !headers.has("X-Frame-Options")) headers.set("X-Frame-Options", "DENY");
  return { ...extra, headers };
}

const NO_CACHE = "no-cache, must-revalidate";
const JS_CT = "text/javascript;charset=UTF-8";
const CSS_CT = "text/css;charset=UTF-8";
const HTML_CT = "text/html; charset=utf-8";

// chat.html 经 esbuild Data 规则 import：生产为 string；dev/local 运行时可能是其他类型，健壮转换
function toHtmlString(v) {
  if (typeof v === "string") return v;
  if (v && typeof v === "object") {
    if (typeof v.default === "string") return v.default;
    if (ArrayBuffer.isView(v) || v instanceof ArrayBuffer) {
      try { return new TextDecoder().decode(v); } catch {}
    }
  }
  console.warn("[v2] chat.html import 非 string，实际类型:", typeof v, v && Object.keys(v));
  return "";
}

// v2 首页：v1 chat.html 原样 + 末尾注入 v2 增强脚本（复用为底，增强在上）
const V2_HOME = toHtmlString(V2_HTML).replace(
  "</html>",
  '<script type="module" src="/static/enhance.js"></script>\n</html>'
);

export default {
  /**
   * @param {Request} request
   * @param {import("../types.js").Env} env
   * @returns {Promise<Response>}
   */
  async fetch(request, env) {
    const url = new URL(request.url);
    const parts = url.pathname.split("/").filter(Boolean);
    const top = parts[0] || "";

    // ① v2 首页
    if (top === "" || top === "index.html") {
      const banned = await checkIpBan(request, env);
      if (banned) return new Response("你的IP已被封禁，无法访问。", { status: 403 });
      return new Response(V2_HOME, secureHeaders({
        status: 200,
        headers: { "Content-Type": HTML_CT, "Cache-Control": NO_CACHE, "Surrogate-Control": "no-store" },
      }));
    }

    // ② 静态模块树（v1 共用注册表 + v2 增强入口）
    if (top === "static") {
      const modPath = parts.slice(1).join("/");
      let mod = CHAT_MODULES[modPath] || ADMIN_MODULES[modPath] || null;
      let ct = JS_CT;
      if (!mod && modPath === "chat.js") mod = CHAT_JS;
      if (!mod && modPath === "admin.js") mod = ADMIN_JS;
      if (!mod && modPath === "chat/style.css") { mod = CHAT_STYLE; ct = CSS_CT; }
      if (!mod && modPath === "chat/game-style.css") { mod = CHAT_GAME_STYLE; ct = CSS_CT; }
      if (!mod && modPath === "styles/all-styles.css") { mod = ALL_STYLES; ct = CSS_CT; }
      if (!mod && modPath === "styles/acrylic-theme.css") { mod = ACRYLIC_THEME; ct = CSS_CT; }
      if (!mod && modPath === "theme-switch.js") mod = THEME_SWITCH_JS;
      if (!mod && modPath === "enhance.js") mod = ENHANCE;
      if (mod) {
        return new Response(mod, { status: 200, headers: { "Content-Type": ct, "Cache-Control": NO_CACHE } });
      }
      return fallbackToV1(request);
    }

    // ③ /api/** → 共用 API 路由（v1 全端点本地处理）
    if (top === "api" && parts.length > 1) {
      if (parts[1] !== "admin") {
        const banned = await checkIpBan(request, env);
        if (banned) return new Response("你的IP已被封禁，无法访问。", { status: 403 });
      }
      try {
        return await handleApi(parts.slice(1), request, env);
      } catch (e) {
        console.error("[v2] api error:", e);
        return new Response(JSON.stringify({ error: "服务器内部错误" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    // ④ WS 升级：跨 worker 无法透传 → 明确拒绝（v1 客户端经 enhance.js 直连 v1）
    const upgrade = (request.headers.get("Upgrade") || "").toLowerCase();
    if (upgrade === "websocket") {
      return new Response("v2 站 WebSocket 直连 v1（跨 worker 无法透传）", { status: 400 });
    }

    // ⑤ sw.js：v1 main.js 会注册 /sw.js；v2 域不引入 v1 的 SW 缓存策略，404 拦截（注册静默失败）
    if (top === "sw.js") {
      return new Response(null, { status: 404 });
    }

    // ⑥ 其余页面 → v1
    return fallbackToV1(request);
  },
};

/** IP 封禁检查（同 v1：registry is-ip-banned；仅首页与 /api 走，static 资源豁免提速加载） */
async function checkIpBan(request, env) {
  const clientIp = request.headers.get("CF-Connecting-IP") || "";
  if (!clientIp || !env.registry) return false;
  try {
    const registryId = env.registry.idFromName("global");
    const stub = env.registry.get(registryId);
    const res = await stub.fetch("https://dummy-url/is-ip-banned?ip=" + encodeURIComponent(clientIp));
    const data = await res.json();
    return !!data.banned;
  } catch (e) {
    console.error("[v2] IP封禁检查失败:", e);
    return false;
  }
}
