// 前端模块源码注册表（esbuild Data 规则 text loader）— v1/v2 worker 共用
// 由 scripts/gen-frontend-modules.mjs 从 src/index.mjs 抽取，路径已改为相对 src/core/

import CHAT_JS from "../chat.js";
import ADMIN_JS from "../admin.js";
import CHAT_MAIN from "../client/chat/main.js";
import CHAT_STATE from "../client/chat/state.js";
import CHAT_VIP from "../client/chat/vip.js";
import CHAT_ASCII from "../client/chat/ascii.js";
import CHAT_AUTH from "../client/chat/auth.js";
import CHAT_ROOMS from "../client/chat/rooms.js";
import CHAT_RENDERERS from "../client/chat/renderers.js";
import CHAT_UI from "../client/chat/ui.js";
import CHAT_SEARCH from "../client/chat/search.js";
import CHAT_MENU from "../client/chat/menu.js";
import CHAT_DM from "../client/chat/dm.js";
import CHAT_COMMANDS from "../client/chat/commands.js";
import CHAT_SHOP from "../client/chat/shop.js";
import CHAT_LOTTERY from "../client/chat/lottery.js";
import CHAT_TASKS from "../client/chat/tasks.js";
import CHAT_CORE from "../client/chat/core.js";
import CHAT_WEBSOCKET from "../client/chat/websocket.js";
import CHAT_BANNER from "../client/chat/banner.js";
import CHAT_FAVORITES from "../client/chat/favorites.js";
import CHAT_HIGHLIGHTS from "../client/chat/highlights.js";
import CHAT_ROOMINFO from "../client/chat/roominfo.js";
import CHAT_NOTE from "../client/chat/note.js";
import CHAT_KEYWORDS from "../client/chat/keywords.js";
import CHAT_GAMES from "../client/chat/games.js";
import CHAT_FILESPANEL from "../client/chat/filespanel.js";
import CHAT_SETTINGS from "../client/chat/settings.js";
import CHAT_MUSIC from "../client/chat/music.js";
import CHAT_GAME_CORE from "../client/chat/game-core.js";
import CHAT_GAME_SIMPLE from "../client/chat/game-simple.js";
import CHAT_GAME_CARDS from "../client/chat/game-cards.js";
import CHAT_GAME_BOARD from "../client/chat/game-board.js";
import CHAT_GAME_ACTION from "../client/chat/game-action.js";
import CHAT_GAME_ARCADE from "../client/chat/game-arcade.js";
import CHAT_CHANNELS from "../client/chat/channels.js";
import CHAT_ACHIEVEMENTS from "../client/chat/achievements.js";
import CHAT_ICCO from "../client/chat/icco.js";
import CHAT_ICCO_ASSETS from "../client/chat/icco-assets.js";
import CHAT_HACKNET from "../client/chat/hacknet.js";
import CHAT_HACKNET_GAME from "../client/chat/hacknet-game.js";
import CHAT_UPLOAD from "../client/chat/upload.js";
import CHAT_IMAGE_UPLOAD from "../client/chat/image-upload.js";
import CHAT_VOICE_RECORD from "../client/chat/voice-record.js";
import CHAT_FILE_UPLOAD from "../client/chat/file-upload.js";
import CHAT_MENTION from "../client/chat/mention.js";
import CHAT_EMOJI_PANEL from "../client/chat/emoji-panel.js";
import CHAT_SEASON from "../client/chat/season.js";
import CHAT_MARKET from "../client/chat/market.js";
import CHAT_RELATION from "../client/chat/relation.js";
import CHAT_MODAL_MANAGER from "../client/chat/modal-manager.js";
import CHAT_MODAL_SETTINGS from "../client/chat/modals/settings.js";
import CHAT_DOC_STORE from "../client/chat/doc-store.js";
import CHAT_MODAL_KB from "../client/chat/modals/kb.js";
// 🧪 v1.53 批1 经济域弹窗 Vue 化
import CHAT_MODAL_SHOP from "../client/chat/modals/shop.js";
import CHAT_MODAL_MARKET from "../client/chat/modals/market.js";
import CHAT_MODAL_LOTTERY from "../client/chat/modals/lottery.js";
import CHAT_MODAL_TASKS from "../client/chat/modals/tasks.js";
import CHAT_MODAL_SEASON from "../client/chat/modals/season.js";
import CHAT_MODAL_RELATION from "../client/chat/modals/relation.js";
// 🧪 v1.53 批2 工具域弹窗/面板 Vue 化
import CHAT_MODAL_MUSIC from "../client/chat/modals/music.js";
import CHAT_MODAL_DM from "../client/chat/modals/dm.js";
import CHAT_MODAL_FAVORITES from "../client/chat/modals/favorites.js";
import CHAT_MODAL_ACHIEVEMENTS from "../client/chat/modals/achievements.js";
import CHAT_MODAL_HIGHLIGHTS from "../client/chat/modals/highlights.js";
import CHAT_MODAL_ROOMINFO from "../client/chat/modals/roominfo.js";
import CHAT_MODAL_FILESPANEL from "../client/chat/modals/filespanel.js";
import CHAT_MODAL_SEARCH from "../client/chat/modals/search.js";
import CHAT_MODAL_SESSIONS from "../client/chat/modals/sessions.js";
// 🧪 v1.53 批3 游戏宿主 + 导航壳（Vue 导航组件 nav.js）
import CHAT_NAV from "../client/chat/nav.js";
import CHAT_STYLE from "../client/chat/style.css";
import CHAT_GAME_STYLE from "../client/chat/game-style.css";
import ALL_STYLES from "../client/styles/all-styles.css";
import ACRYLIC_THEME from "../client/styles/acrylic-theme.css";
import THEME_SWITCH_JS from "../client/theme-switch.js";
import ADMIN_MAIN from "../client/admin/main.js";
import ADMIN_STATE from "../client/admin/state.js";
import ADMIN_UTILS from "../client/admin/utils.js";
import ADMIN_AUTH from "../client/admin/auth.js";
import ADMIN_ROOMS from "../client/admin/rooms.js";
import ADMIN_USERS from "../client/admin/users.js";
import ADMIN_HISTORY from "../client/admin/history.js";
import ADMIN_TAGS from "../client/admin/tags.js";
import ADMIN_POINTS from "../client/admin/points.js";
import ADMIN_EXP from "../client/admin/exp.js";
import ADMIN_LEVELSTYLE from "../client/admin/levelstyle.js";
import ADMIN_SHOP from "../client/admin/shop.js";
import ADMIN_TASKS from "../client/admin/tasks.js";
import ADMIN_LOTTERY from "../client/admin/lottery.js";
import ADMIN_KEY from "../client/admin/key.js";
import ADMIN_ROUTING from "../client/admin/routing.js";
import ADMIN_DASHBOARD from "../client/admin/dashboard.js";
import ADMIN_IPGROUP from "../client/admin/ipgroup.js";
import ADMIN_MESSAGES from "../client/admin/messages.js";
import ADMIN_BOT from "../client/admin/bot.js";
import ADMIN_SENDMESSAGE from "../client/admin/sendmessage.js";
import ADMIN_USERMODAL from "../client/admin/usermodal.js";
import ADMIN_REDEEM from "../client/admin/redeem.js";
import ADMIN_KICKPROTECT from "../client/admin/kickprotect.js";
import ADMIN_LOG from "../client/admin/log.js";
import ADMIN_WEBHOOKS from "../client/admin/webhooks.js";
import ADMIN_SEASON from "../client/admin/season.js";
import ADMIN_HONOR from "../client/admin/honor.js";
import ADMIN_MARKET from "../client/admin/market.js";
import ADMIN_LP from "../client/admin/lp.js";
// 🧪 v1.51 Vue3 运行时（esm-browser.prod，含编译器），供 /static/admin/lp.js 使用
import ADMIN_VUE from "../client/admin/vendor/vue.js";
// 🧪 v1.52 管理后台 Vue3 迁移 - 新后台模块
import ADMIN_VUE_APP from "../client/admin/app.js";
import ADMIN_VUE_STORE from "../client/admin/store.js";
import ADMIN_VUE_SEC_DASHBOARD from "../client/admin/sections/dashboard.js";
import ADMIN_VUE_SEC_ROOMS from "../client/admin/sections/rooms.js";
import ADMIN_VUE_SEC_USERS from "../client/admin/sections/users.js";
import ADMIN_VUE_SEC_BANS from "../client/admin/sections/bans.js";
import ADMIN_VUE_SEC_IPBANS from "../client/admin/sections/ipbans.js";
import ADMIN_VUE_SEC_BLACKLIST from "../client/admin/sections/blacklist.js";
import ADMIN_VUE_SEC_HISTORY from "../client/admin/sections/history.js";
import ADMIN_VUE_SEC_TAGS from "../client/admin/sections/tags.js";
import ADMIN_VUE_SEC_POINTS from "../client/admin/sections/points.js";
import ADMIN_VUE_SEC_MARKET from "../client/admin/sections/market.js";
import ADMIN_VUE_SEC_EXP from "../client/admin/sections/exp.js";
import ADMIN_VUE_SEC_LEVELSTYLE from "../client/admin/sections/levelstyle.js";
import ADMIN_VUE_SEC_SHOP from "../client/admin/sections/shop.js";
import ADMIN_VUE_SEC_TASKS from "../client/admin/sections/tasks.js";
import ADMIN_VUE_SEC_LOTTERY from "../client/admin/sections/lottery.js";
import ADMIN_VUE_SEC_REDEEM from "../client/admin/sections/redeem.js";
import ADMIN_VUE_SEC_IPGROUP from "../client/admin/sections/ipgroup.js";
import ADMIN_VUE_SEC_WEBHOOKS from "../client/admin/sections/webhooks.js";
import ADMIN_VUE_SEC_BOT from "../client/admin/sections/bot.js";
import ADMIN_VUE_SEC_SENDMESSAGE from "../client/admin/sections/sendmessage.js";
import ADMIN_VUE_SEC_KICKPROTECT from "../client/admin/sections/kickprotect.js";
import ADMIN_VUE_SEC_ADMINKEY from "../client/admin/sections/adminkey.js";
import ADMIN_VUE_SEC_LOG from "../client/admin/sections/log.js";
import ADMIN_VUE_SEC_SEASON from "../client/admin/sections/season.js";
import ADMIN_VUE_SEC_HONOR from "../client/admin/sections/honor.js";
import ADMIN_VUE_SEC_EMOJI from "../client/admin/sections/emoji.js";
import ADMIN_VUE_SEC_USERMODAL from "../client/admin/sections/usermodal.js";
import ADMIN_VUE_SEC_STATS from "../client/admin/sections/stats.js";

// i18n 已内联进 state.js；此 re-export 兼容仍引用 ./i18n.js 的旧前端缓存，避免登录模块加载失败
const CHAT_I18N = 'export { t, getLang, setLang, applyI18n, LANG_KEY } from "./state.js";';
export const CHAT_MODULES = {
  "chat/main.js": CHAT_MAIN,
  "chat/state.js": CHAT_STATE,
  "chat/i18n.js": CHAT_I18N,
  "chat/vip.js": CHAT_VIP,
  "chat/ascii.js": CHAT_ASCII,
  "chat/auth.js": CHAT_AUTH,
  "chat/rooms.js": CHAT_ROOMS,
  "chat/renderers.js": CHAT_RENDERERS,
  "chat/ui.js": CHAT_UI,
  "chat/search.js": CHAT_SEARCH,
  "chat/menu.js": CHAT_MENU,
  "chat/dm.js": CHAT_DM,
  "chat/commands.js": CHAT_COMMANDS,
  "chat/shop.js": CHAT_SHOP,
  "chat/lottery.js": CHAT_LOTTERY,
  "chat/tasks.js": CHAT_TASKS,
  "chat/core.js": CHAT_CORE,
  "chat/websocket.js": CHAT_WEBSOCKET,
  "chat/banner.js": CHAT_BANNER,
  "chat/favorites.js": CHAT_FAVORITES,
  "chat/highlights.js": CHAT_HIGHLIGHTS,
  "chat/roominfo.js": CHAT_ROOMINFO,
  "chat/note.js": CHAT_NOTE,
  "chat/keywords.js": CHAT_KEYWORDS,
  "chat/filespanel.js": CHAT_FILESPANEL,
  "chat/games.js": CHAT_GAMES,
  "chat/settings.js": CHAT_SETTINGS,
  "chat/music.js": CHAT_MUSIC,
  "chat/game-core.js": CHAT_GAME_CORE,
  "chat/game-simple.js": CHAT_GAME_SIMPLE,
  "chat/game-cards.js": CHAT_GAME_CARDS,
  "chat/game-board.js": CHAT_GAME_BOARD,
  "chat/game-action.js": CHAT_GAME_ACTION,
  "chat/game-arcade.js": CHAT_GAME_ARCADE,
  "chat/channels.js": CHAT_CHANNELS,
  "chat/achievements.js": CHAT_ACHIEVEMENTS,
  "chat/icco.js": CHAT_ICCO,
  "chat/icco-assets.js": CHAT_ICCO_ASSETS,
  "chat/hacknet.js": CHAT_HACKNET,
  "chat/hacknet-game.js": CHAT_HACKNET_GAME,
  "chat/upload.js": CHAT_UPLOAD,
  "chat/image-upload.js": CHAT_IMAGE_UPLOAD,
  "chat/voice-record.js": CHAT_VOICE_RECORD,
  "chat/file-upload.js": CHAT_FILE_UPLOAD,
  "chat/mention.js": CHAT_MENTION,
  "chat/emoji-panel.js": CHAT_EMOJI_PANEL,
  "chat/season.js": CHAT_SEASON,
  "chat/market.js": CHAT_MARKET,
  "chat/relation.js": CHAT_RELATION,
  // 🧪 v1.53 聊天室 Vue3 弹窗管理器（复用 ADMIN_VUE，零重复下载）
  "chat/vendor/vue.js": ADMIN_VUE,
  "chat/modal-manager.js": CHAT_MODAL_MANAGER,
  "chat/modals/settings.js": CHAT_MODAL_SETTINGS,
  // v1.56 内容沉淀：房间知识库
  "chat/doc-store.js": CHAT_DOC_STORE,
  "chat/modals/kb.js": CHAT_MODAL_KB,
  "chat/modals/shop.js": CHAT_MODAL_SHOP,
  "chat/modals/market.js": CHAT_MODAL_MARKET,
  "chat/modals/lottery.js": CHAT_MODAL_LOTTERY,
  "chat/modals/tasks.js": CHAT_MODAL_TASKS,
  "chat/modals/season.js": CHAT_MODAL_SEASON,
  "chat/modals/relation.js": CHAT_MODAL_RELATION,
  "chat/modals/music.js": CHAT_MODAL_MUSIC,
  "chat/modals/dm.js": CHAT_MODAL_DM,
  "chat/modals/favorites.js": CHAT_MODAL_FAVORITES,
  "chat/modals/achievements.js": CHAT_MODAL_ACHIEVEMENTS,
  "chat/modals/highlights.js": CHAT_MODAL_HIGHLIGHTS,
  "chat/modals/roominfo.js": CHAT_MODAL_ROOMINFO,
  "chat/modals/filespanel.js": CHAT_MODAL_FILESPANEL,
  "chat/modals/search.js": CHAT_MODAL_SEARCH,
  "chat/modals/sessions.js": CHAT_MODAL_SESSIONS,
  "chat/nav.js": CHAT_NAV,
};

export const ADMIN_MODULES = {
  "admin/main.js": ADMIN_MAIN,
  "admin/state.js": ADMIN_STATE,
  "admin/utils.js": ADMIN_UTILS,
  "admin/auth.js": ADMIN_AUTH,
  "admin/rooms.js": ADMIN_ROOMS,
  "admin/users.js": ADMIN_USERS,
  "admin/history.js": ADMIN_HISTORY,
  "admin/tags.js": ADMIN_TAGS,
  "admin/points.js": ADMIN_POINTS,
  "admin/exp.js": ADMIN_EXP,
  "admin/levelstyle.js": ADMIN_LEVELSTYLE,
  "admin/shop.js": ADMIN_SHOP,
  "admin/tasks.js": ADMIN_TASKS,
  "admin/lottery.js": ADMIN_LOTTERY,
  "admin/key.js": ADMIN_KEY,
  "admin/routing.js": ADMIN_ROUTING,
  "admin/dashboard.js": ADMIN_DASHBOARD,
  "admin/ipgroup.js": ADMIN_IPGROUP,
  "admin/messages.js": ADMIN_MESSAGES,
  "admin/bot.js": ADMIN_BOT,
  "admin/sendmessage.js": ADMIN_SENDMESSAGE,
  "admin/usermodal.js": ADMIN_USERMODAL,
  "admin/redeem.js": ADMIN_REDEEM,
  "admin/kickprotect.js": ADMIN_KICKPROTECT,
  "admin/log.js": ADMIN_LOG,
  "admin/webhooks.js": ADMIN_WEBHOOKS,
  "admin/season.js": ADMIN_SEASON,
  "admin/honor.js": ADMIN_HONOR,
  "admin/market.js": ADMIN_MARKET,
  "admin/lp.js": ADMIN_LP,
  "admin/vendor/vue.js": ADMIN_VUE,
  // 🧪 v1.52 管理后台 Vue3 迁移
  "admin/app.js": ADMIN_VUE_APP,
  "admin/store.js": ADMIN_VUE_STORE,
  "admin/sections/dashboard.js": ADMIN_VUE_SEC_DASHBOARD,
  "admin/sections/rooms.js": ADMIN_VUE_SEC_ROOMS,
  "admin/sections/users.js": ADMIN_VUE_SEC_USERS,
  "admin/sections/bans.js": ADMIN_VUE_SEC_BANS,
  "admin/sections/ipbans.js": ADMIN_VUE_SEC_IPBANS,
  "admin/sections/blacklist.js": ADMIN_VUE_SEC_BLACKLIST,
  "admin/sections/history.js": ADMIN_VUE_SEC_HISTORY,
  "admin/sections/tags.js": ADMIN_VUE_SEC_TAGS,
  "admin/sections/points.js": ADMIN_VUE_SEC_POINTS,
  "admin/sections/market.js": ADMIN_VUE_SEC_MARKET,
  "admin/sections/exp.js": ADMIN_VUE_SEC_EXP,
  "admin/sections/levelstyle.js": ADMIN_VUE_SEC_LEVELSTYLE,
  "admin/sections/shop.js": ADMIN_VUE_SEC_SHOP,
  "admin/sections/tasks.js": ADMIN_VUE_SEC_TASKS,
  "admin/sections/lottery.js": ADMIN_VUE_SEC_LOTTERY,
  "admin/sections/redeem.js": ADMIN_VUE_SEC_REDEEM,
  "admin/sections/ipgroup.js": ADMIN_VUE_SEC_IPGROUP,
  "admin/sections/webhooks.js": ADMIN_VUE_SEC_WEBHOOKS,
  "admin/sections/bot.js": ADMIN_VUE_SEC_BOT,
  "admin/sections/sendmessage.js": ADMIN_VUE_SEC_SENDMESSAGE,
  "admin/sections/kickprotect.js": ADMIN_VUE_SEC_KICKPROTECT,
  "admin/sections/adminkey.js": ADMIN_VUE_SEC_ADMINKEY,
  "admin/sections/log.js": ADMIN_VUE_SEC_LOG,
  "admin/sections/season.js": ADMIN_VUE_SEC_SEASON,
  "admin/sections/honor.js": ADMIN_VUE_SEC_HONOR,
  "admin/sections/emoji.js": ADMIN_VUE_SEC_EMOJI,
  "admin/sections/usermodal.js": ADMIN_VUE_SEC_USERMODAL,
  "admin/sections/stats.js": ADMIN_VUE_SEC_STATS,
};
// 样式 / 独立脚本（v1 静态路由使用）
export {
  CHAT_JS,
  ADMIN_JS,
  CHAT_STYLE,
  CHAT_GAME_STYLE,
  ALL_STYLES,
  ACRYLIC_THEME,
  THEME_SWITCH_JS,
};
