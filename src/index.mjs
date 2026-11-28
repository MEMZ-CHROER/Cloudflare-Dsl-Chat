// @ts-nocheck
// v1.57 代码质量 A 层：Worker 入口（页面路由 + API 分发 + 前端模块字符串注册表）
// 类型契约见 src/types.js（Env），工具见 src/utils.mjs
// 说明：本文件是打包器入口，批量 import ~120 个前端模块（esbuild text loader，多数无
// export default）及被 tsconfig exclude 的 chat.js/admin.js，@ts-check 会报 TS1192/TS2306
// 海量错且无类型价值，故降级为 @ts-nocheck（JSDoc 仍保留作签名文档）。
import HTML from "./chat.html";
import ADMIN from "./admin.html";
// v1.52 管理后台 Vue3 迁移 - 收尾切换：/admin 已正式指向 Vue3 新后台。
// 旧后台代码与注册全部保留，保底入口 /admin-legacy（routing.js 前缀归一化兼容）。
import ADMIN_VUE_HTML from "./admin-vue.html";
import TASKS from "./tasks.html";
import CHANGELOG from "./changelog.html";
import BUGS from "./bugs.html";
import LP from "./lp.html";
import FAVICON_B64 from "./favicon-data.mjs";
import HELP from "./help.html";
import ABOUT from "./about.html";
import LEADERBOARD from "./leaderboard.html";
import USERPAGE from "./user.html";
import ROOMSPAGE from "./rooms.html";
import ONLINEPAGE from "./online.html";
import STATSPAGE from "./stats.html";
import REDEEM from "./redeem.html";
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
} from "./core/frontend-modules.mjs";

import { handleErrors } from "./core/utils.mjs";
import { handleApi } from "./core/api-router.mjs";
import ARCHIVE from "./archive.html";

// Re-export Durable Object 类供 wrangler 识别（后端共用 src/core，v1/v2 同源）
export { ChatRoom } from "./core/chatroom.mjs";
export { RoomRegistry } from "./core/registry.mjs";
export { VersionArchive } from "./core/archive.mjs";
export { FileBucket } from "./core/filebucket.mjs";

// Env 类型契约见 src/types.js（@typedef Env），此处不再重复定义

// 通用安全响应头包装器
function secureResponse(body, init) {
  let headers = new Headers(init?.headers);
  if (!headers.has("X-Content-Type-Options")) headers.set("X-Content-Type-Options", "nosniff");
  if (!headers.has("Referrer-Policy")) headers.set("Referrer-Policy", "same-origin");
  // HTML页面额外安全头
  let ct = headers.get("Content-Type") || "";
  if (ct.includes("text/html")) {
    if (!headers.has("X-Frame-Options")) headers.set("X-Frame-Options", "DENY");
  }
  return new Response(body, { ...init, headers });
}

export default {
  /**
   * Worker 入口：处理所有 HTTP 请求（页面路由 + 静态模块 + API 分发）
   * @param {Request} request 原始请求
   * @param {import("./types.js").Env} env Worker 环境（DO bindings + 密钥）
   * @returns {Promise<Response>}
   */
  async fetch(request, env) {
    return await handleErrors(request, async () => {
      let url = new URL(request.url);
      let path = url.pathname.slice(1).split("/");

      // IP 封禁检查
      if (
        path[0] !== "admin" &&
        path[0] !== "admin-vue" &&
        path[0] !== "admin-legacy" &&
        path[0] !== "tasks" &&
        path[0] !== "help" &&
        path[0] !== "about" &&
        path[0] !== "leaderboard" &&
        path[0] !== "user" &&
        path[0] !== "rooms" &&
        path[0] !== "online" &&
        path[0] !== "stats" &&
        path[0] !== "redeem" &&
        !(path[0] === "api" && path[1] === "admin")
      ) {
        let clientIp = request.headers.get("CF-Connecting-IP") || "";
        if (clientIp) {
          try {
            let registryId = env.registry.idFromName("global");
            let stub = env.registry.get(registryId);
            let ipCheck = await stub.fetch("https://dummy-url/is-ip-banned?ip=" + encodeURIComponent(clientIp));
            let ipResult = await ipCheck.json();
            if (ipResult.banned) {
              return new Response("你的IP已被封禁，无法访问。", { status: 403 });
            }
          } catch (e) {
            console.error("IP封禁检查失败:", e);
          }
        }
      }

      // 静态 JS 文件
      if (path[0] === "static") {
        let modPath = path.slice(1).join("/");
        let mod = CHAT_MODULES[modPath];
        if (!mod) mod = ADMIN_MODULES[modPath];
        if (mod) {
          return new Response(mod, {
            headers: { "Content-Type": "text/javascript;charset=UTF-8", "Cache-Control": "no-cache, must-revalidate" },
          });
        }
        if (modPath === "chat.js") {
          return new Response(CHAT_JS, {
            headers: {
              "Content-Type": "text/javascript;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Content-Type-Options": "nosniff",
            },
          });
        }
        if (modPath === "admin.js") {
          return new Response(ADMIN_JS, {
            headers: {
              "Content-Type": "text/javascript;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Content-Type-Options": "nosniff",
            },
          });
        }
        if (modPath === "chat/style.css") {
          return new Response(CHAT_STYLE, {
            headers: { "Content-Type": "text/css;charset=UTF-8", "Cache-Control": "no-cache, must-revalidate" },
          });
        }
        if (modPath === "chat/game-style.css") {
          return new Response(CHAT_GAME_STYLE, {
            headers: { "Content-Type": "text/css;charset=UTF-8", "Cache-Control": "no-cache, must-revalidate" },
          });
        }
        if (modPath === "styles/all-styles.css") {
          return new Response(ALL_STYLES, {
            headers: { "Content-Type": "text/css;charset=UTF-8", "Cache-Control": "no-cache, must-revalidate" },
          });
        }
        if (modPath === "styles/acrylic-theme.css") {
          return new Response(ACRYLIC_THEME, {
            headers: { "Content-Type": "text/css;charset=UTF-8", "Cache-Control": "no-cache, must-revalidate" },
          });
        }
        if (modPath === "theme-switch.js") {
          return new Response(THEME_SWITCH_JS, {
            headers: {
              "Content-Type": "application/javascript;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
            },
          });
        }
      }

      if (!path[0]) {
        return new Response(HTML, {
          headers: {
            "Content-Type": "text/html;charset=UTF-8",
            "Cache-Control": "no-cache, must-revalidate",
            "X-Frame-Options": "DENY",
            "X-Content-Type-Options": "nosniff",
            "Referrer-Policy": "same-origin",
          },
        });
      }

      if (path[0] === "manifest.json") {
        return new Response(
          JSON.stringify({
            name: "Cloud Chat",
            short_name: "CloudChat",
            description: "Cloudflare Workers 聊天室",
            start_url: "/",
            display: "standalone",
            background_color: "#f0f2f5",
            theme_color: "#4a6cf7",
            icons: [
              { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
              { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
              { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
            ],
          }),
          { headers: { "Content-Type": "application/json" } }
        );
      }

      if (path[0] === "icon.svg") {
        return new Response(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
            <rect width="512" height="512" rx="64" fill="#4a6cf7"/>
            <text x="256" y="340" font-size="280" font-weight="bold" fill="white" text-anchor="middle" font-family="sans-serif">C</text>
          </svg>`,
          { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "no-cache, must-revalidate" } }
        );
      }

      if (path[0] === "favicon.ico") {
        // 聊天室图标（32x32 ICO，base64 由 favicon-data.mjs 内嵌）：替代原 204 空响应
        let bytes = Uint8Array.from(atob(FAVICON_B64), (c) => c.charCodeAt(0));
        return new Response(bytes, {
          headers: { "Content-Type": "image/x-icon", "Cache-Control": "no-cache, must-revalidate" },
        });
      }

      if (path[0] === "sw.js") {
        return new Response(
          `const CACHE="cloudchat-v7";
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(["/","/admin/"])));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(m=>m||new Response("网络不可用",{status:503,headers:{"Content-Type":"text/plain"}}))));});`,
          { headers: { "Content-Type": "application/javascript", "Cache-Control": "no-cache" } }
        );
      }

      // 页面路由
      switch (path[0]) {
        case "api":
          return handleApi(path.slice(1), request, env);

        // v1.52 收尾切换：/admin 正式指向 Vue3 新后台（AdminApp）
        case "admin":
        case "admin-vue":
          return new Response(ADMIN_VUE_HTML, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        // v1.52 收尾：旧后台保底入口（代码/注册全保留，routing.js 前缀归一化兼容）
        case "admin-legacy":
          return new Response(ADMIN, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "tasks":
          return new Response(TASKS, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "changelog":
          return new Response(CHANGELOG, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "bugs":
          return new Response(BUGS, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "help":
          return new Response(HELP, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "about":
          return new Response(ABOUT, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "leaderboard":
          return new Response(LEADERBOARD, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "user":
          return new Response(USERPAGE, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "rooms":
          return new Response(ROOMSPAGE, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "online":
          return new Response(ONLINEPAGE, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "stats":
          return new Response(STATSPAGE, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "archive":
          return new Response(ARCHIVE, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        case "redeem":
          return new Response(REDEEM, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        // 🧪 v1.50 LuckPerms 独立权限编辑器（全屏应用，仿 LuckPermsWeb；数据仍走 super-only /api/admin/lp）
        case "lp":
          return new Response(LP, {
            headers: {
              "Content-Type": "text/html;charset=UTF-8",
              "Cache-Control": "no-cache, must-revalidate",
              "X-Frame-Options": "DENY",
              "X-Content-Type-Options": "nosniff",
              "Referrer-Policy": "same-origin",
            },
          });

        default:
          return new Response("未找到", { status: 404 });
      }
    });
  },
};
