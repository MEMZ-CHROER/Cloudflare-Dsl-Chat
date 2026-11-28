/**
 * v2 增强入口 — 浏览器侧 ESM，v2 worker 首页在 v1 main.js 之后注入
 *
 * 定位（v2 准则：v1 是下限基线，override 增强做出提升）：
 * - v1 全部功能由镜像模块树提供（/static/chat/**），此处不重复实现
 * - 本脚本只做 v2 专属增强：环境适配、性能优化、v1 没有的新能力
 *
 * 加载时序：type=module 按文档顺序 deferred 执行，main.js（v1 入口）先于本脚本求值。
 * 本脚本 import 的 /static/chat/* 与 main.js 同源同实例（浏览器按 URL 去重模块图）。
 */
import { state } from "/static/chat/state.js";

// ── 增强 1：WS 直连 v1 域名 ─────────────────────────────
// v2 worker 的 Durable Object 跨 worker 借用 v1（script_name 绑定），
// WebSocket 升级无法跨 worker 透传 → 聊天实时连接直连 v1 站。
// 鉴权不受影响：v1 客户端首条消息携带 localStorage.chat_token（当前 v2 域页面），
// 房间密码房经 ?password= query 校验（registry verify-password，两站共享数据）。
state.hostname = "chat.liuxiyu.cn";

// ── 增强 2（预留挂点）：性能 / UX / 新能力 ──────────────
// 后续增量：消息批量渲染优化、虚拟滚动、v2 专属能力等，逐条追加在此文件。
console.log("[v2] enhance loaded, ws hostname →", state.hostname);
