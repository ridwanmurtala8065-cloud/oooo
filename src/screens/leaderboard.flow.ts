import TelegramBot, { InlineKeyboardMarkup } from "node-telegram-bot-api";
import { ScreenId, screenRouteCb } from "./home.dashboard";
import { buildKeyboard, actionButton } from "./ui.helpers";
import { getRoiLeaderboard, getVolumeLeaderboard, getReferralLeaderboard, getLeaderboardUserCount, getTotalLeaderboard } from "../services/leaderboard.service";

const editOrSend = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  text: string,
  keyboard: InlineKeyboardMarkup
) => {
  try {
    await bot.editMessageText(text, {
      chat_id: chatId,
      message_id: messageId,
      parse_mode: "Markdown",
      reply_markup: keyboard,
      disable_web_page_preview: true,
    });
  } catch (e) {
    // If message can't be edited (too old / not modified), send a new one.
    await bot.sendMessage(chatId, text, {
      parse_mode: "Markdown",
      reply_markup: keyboard,
      disable_web_page_preview: true,
    });
  }
};

import { isAdmin } from "../config/admin";

type LbView = "VOLUME" | "ROI" | "REFERRAL" | "TOTAL";

const formatUsd = (n: number) => {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
};

const formatPct = (n: number) => {
  if (!Number.isFinite(n)) return "—";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}%`;
};

const getEmoji = (roi: number) => (roi >= 0 ? "🟢" : "🔴");

const maskUsername = (username: string, isAdmin: boolean): string => {
  if (isAdmin) return username;
  if (!username || username.length === 0) return "U****";
  if (username.startsWith("@")) {
    return "@U" + "*".repeat(Math.max(1, username.length - 3)) + username.slice(-1);
  }
  return "U" + "*".repeat(Math.max(1, username.length - 2)) + username.slice(-1);
};

export const renderLeaderboardScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  fromId: number | undefined,
  view: LbView = "VOLUME",
  page: number = 0
) => {
  const isAdminUser = isAdmin(fromId);
  const pageSize = 5;
  const totalUsers = await getLeaderboardUserCount();
  const maxRows = 500; // show up to top 500
  const cappedUsers = Math.min(totalUsers, maxRows);
  const totalPages = Math.max(1, Math.ceil(cappedUsers / pageSize));
  const safePage = Math.min(Math.max(0, page), totalPages - 1);

  let slice;
  if (view === "ROI") {
    slice = await getRoiLeaderboard(safePage, pageSize);
  } else if (view === "REFERRAL") {
    slice = await getReferralLeaderboard(safePage, pageSize);
  } else if (view === "TOTAL") {
    slice = await getTotalLeaderboard(safePage, pageSize);
  } else {
    slice = await getVolumeLeaderboard(safePage, pageSize);
  }

  let title: string;
  if (view === "VOLUME") {
    title = "💰 *Leaderboard — Volume*";
  } else if (view === "ROI") {
    title = "📈 *Leaderboard — ROI*";
  } else if (view === "REFERRAL") {
    title = "👥 *Leaderboard — Referrals*";
  } else {
    title = "🏆 *Leaderboard — Total (Composite)*";
  }

  const lines: string[] = [title, "", `_Top ${cappedUsers} • Page ${safePage + 1}/${totalPages}_`, ""];

  if (slice.length === 0) {
    lines.push("No data yet.");
  } else {
    const startRank = safePage * pageSize + 1;
    slice.forEach((r, idx) => {
      const rank = startRank + idx;
      const displayName = maskUsername(r.username || "user", isAdminUser);
      const uname = displayName.startsWith("@") ? displayName : `@${displayName}`;
      const referrals = Number.isFinite(Number((r as any).referralCount)) ? Number((r as any).referralCount) : 0;

      if (view === "TOTAL") {
        const compositeScore = (r as any).compositeScore || 0;
        lines.push(`${rank}. ${uname} — ⭐ *${compositeScore.toFixed(1)}*`);
      } else {
        lines.push(
          `${rank}. ${uname} — ${getEmoji(r.roiPct)} *${formatPct(r.roiPct)}* | 🧾 ${r.totalTrades} | 💰 $${formatUsd(r.totalVolumeUsd)} | 👥 ${referrals}`
        );
      }
    });
  }

  const rows = [
    [
      actionButton("📈 ROI", screenRouteCb("LEADERBOARD", "OPEN", { view: "ROI", page: 0 })),
      actionButton("👥 Referral", screenRouteCb("LEADERBOARD", "OPEN", { view: "REFERRAL", page: 0 })),
      actionButton("💰 Volume", screenRouteCb("LEADERBOARD", "OPEN", { view: "VOLUME", page: 0 }))
    ],
    [actionButton("🏆 Total", screenRouteCb("LEADERBOARD", "OPEN", { view: "TOTAL", page: 0 }))],
    [
      actionButton("⬅️ Prev", screenRouteCb("LEADERBOARD", "OPEN", { view, page: Math.max(0, safePage - 1) })),
      actionButton("➡️ Next", screenRouteCb("LEADERBOARD", "OPEN", { view, page: Math.min(totalPages - 1, safePage + 1) }))
    ],
    [
      actionButton("🔙 Back", screenRouteCb("HOME_DASHBOARD")),
      actionButton("🔄 Refresh", screenRouteCb("LEADERBOARD", "OPEN", { view, page: safePage }))
    ]
  ];

  await editOrSend(bot, chatId, messageId, lines.join("\n"), buildKeyboard(rows));
};

export const handleLeaderboardCallbacks = async (
  bot: TelegramBot,
  callbackMessage: TelegramBot.Message,
  data: { screen_id: ScreenId; action?: string; [k: string]: any }
) => {
  const chatId = callbackMessage.chat.id;
  const messageId = callbackMessage.message_id;

  const fromId = data.__from_id as number | undefined;
  const view = (data.view as LbView | undefined) || "VOLUME";
  const page = Number.isFinite(Number(data.page)) ? Number(data.page) : 0;

  await renderLeaderboardScreen(bot, chatId, messageId, fromId, view, page);
};
