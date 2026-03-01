
import TelegramBot, { CallbackQuery, Message } from "node-telegram-bot-api";
import { UiStateService } from "../services/ui.state.service";
import { screenRouteCb } from "./home.dashboard";
import { LimitOrderModel, LimitSide, LimitTriggerType } from "../models/limit.order.model";
import { TokenService } from "../services/token.metadata";
import { buildKeyboard, actionButton, backRefreshRow } from "./ui.helpers";
import { UserTradeSettingService } from "../services/user.trade.setting.service";

const short = (m: string) => (m.length > 10 ? `${m.slice(0, 4)}…${m.slice(-4)}` : m);

type Draft = {
  side?: LimitSide;
  token_mint?: string;
  symbol?: string;
  trigger_type?: LimitTriggerType;
  trigger_value?: number; // price or mcap
  amount_sol?: number;
  sell_percent?: number;
  slippage_bps?: number;
  priority_mode?: "FAST" | "TURBO" | "ULTRA" | "CUSTOM";
  shield_enabled?: boolean;
  editingId?: string;
};

const modeCycle = (m: any) => {
  const cur = String(m || "FAST").toUpperCase();
  if (cur === "FAST") return "TURBO";
  if (cur === "TURBO") return "ULTRA";
  if (cur === "ULTRA") return "CUSTOM";
  return "FAST";
};

const fmtUsd = (n: number) => {
  if (!Number.isFinite(n) || n <= 0) return "—";
  if (n >= 1) return `$${n.toFixed(4)}`;
  return `$${n.toPrecision(4)}`;
};

const fmtMcap = (n: number) => {
  if (!Number.isFinite(n) || n <= 0) return "—";
  if (n >= 1e9) return `$${(n/1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n/1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n/1e3).toFixed(2)}K`;
  return `$${n.toFixed(2)}`;
};

const getCurValue = async (mint: string, t: LimitTriggerType) => {
  const ov: any = await TokenService.getTokenOverview(mint);
  const price = Number(ov?.price || 0);
  const mcap = Number(ov?.market_cap || ov?.mcap || 0);
  const symbol = String(ov?.symbol || "").toUpperCase() || short(mint);
  const cur = t === "MCAP" ? mcap : price;
  return { symbol, price, mcap, cur };
};

export const renderLimitOrdersScreen = async (
  bot: TelegramBot,
  chatId: number,
  messageId: number,
  username: string
) => {
  const orders = await LimitOrderModel.find({ username, is_active: true }).sort({ createdAt: -1 }).limit(25).lean();

  let text = "📈 *Limit Orders*\n\n";
  if (!orders.length) {
    text += "You have no active limit orders.";
  } else {
    text += "*Active Orders*\n";
    orders.forEach((o: any, i: number) => {
      const side = o.side === "BUY" ? "🟢 BUY" : "🔴 SELL";
      const trig = o.trigger_type === "MCAP" ? fmtMcap(o.trigger_value) : fmtUsd(o.trigger_value);
      const t = `${side} ${o.symbol || short(o.token_mint)} @ ${trig}`;
      text += `\n${i + 1}. ${t}`;
    });
  }

  const rows: any[] = [];
  rows.push([actionButton("➕ Create Limit", "limit_wizard_start")]);
  if (orders.length) {
    rows.push(
      ...orders.map((o: any) => [
        actionButton(
          `${o.side === "BUY" ? "🟢 BUY" : "🔴 SELL"} ${o.symbol || short(o.token_mint)} @ ${
            o.trigger_type === "MCAP" ? fmtMcap(o.trigger_value) : fmtUsd(o.trigger_value)
          }`,
          `limit_open:id=${String(o._id)}`
        ),
      ])
    );
  }
  rows.push([actionButton("🔙 Back", screenRouteCb("HOME_DASHBOARD")), actionButton("🔄 Refresh", screenRouteCb("LIMIT_ORDERS"))]);

  await bot.editMessageText(text, {
    chat_id: chatId,
    message_id: messageId,
    parse_mode: "Markdown",
    reply_markup: buildKeyboard(rows),
  });
};

const renderWizard = async (bot: TelegramBot, chatId: number, messageId: number, username: string) => {
  const ui = await UiStateService.get(username);
  const step = ui?.context?.step;
  const d = (ui?.context?.draft || {}) as Draft;

  // default settings from user
  if (!d.slippage_bps) {
    const s = await UserTradeSettingService.getSlippage(username);
    d.slippage_bps = Number(s?.slippage || 10) * 100;
  }
  if (!d.priority_mode) {
    d.priority_mode = "FAST";
  }
  if (typeof d.shield_enabled !== "boolean") d.shield_enabled = true;
  if (!d.trigger_type) d.trigger_type = "PRICE";

  if (step === "SIDE") {
    const text = "📈 *Create Limit Order*\n\nPick side:";
    const keyboard = buildKeyboard([
      [actionButton("🟢 Buy Limit", `limit_set_side:side=BUY`), actionButton("🔴 Sell Limit", `limit_set_side:side=SELL`)],
      [actionButton("❌ Cancel", "limit_cancel")],
    ]);
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
    return;
  }

  if (step === "TOKEN") {
    const text = "🪙 *Pick Token*\n\nPaste token mint / symbol:";
    const keyboard = buildKeyboard([[actionButton("🔙 Back", `limit_back:to=SIDE` )]]);
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
    return;
  }

  if (step === "TRIGGER") {
    const { symbol, price, mcap, cur } = await getCurValue(d.token_mint!, d.trigger_type!);
    d.symbol = symbol;

    const curLabel = d.trigger_type === "MCAP" ? `Current MC: ${fmtMcap(mcap)}` : `Current Price: ${fmtUsd(price)}`;
    const text =
      `🎯 *Set Trigger*\n\n` +
      `Token: *${symbol}*\n` +
      `${curLabel}\n\n` +
      `Mode: *${d.trigger_type}*`;

    const presets = d.side === "BUY" ? [-5, -10, -20] : [5, 10, 20];
    const keyboard = buildKeyboard([
      [actionButton(`📊 Trigger: ${d.trigger_type === "PRICE" ? "Price" : "MC"}`, `limit_toggle_trigger_type`), actionButton("✏️ Custom", `limit_trigger_custom`)],
      [actionButton(`🎯 ${presets[0] > 0 ? "+" : ""}${presets[0]}%`, `limit_trigger_pct:pct=${presets[0]}`), actionButton(`🎯 ${presets[1] > 0 ? "+" : ""}${presets[1]}%`, `limit_trigger_pct:pct=${presets[1]}`), actionButton(`🎯 ${presets[2] > 0 ? "+" : ""}${presets[2]}%`, `limit_trigger_pct:pct=${presets[2]}`)],
      [actionButton("🔙 Back", `limit_back:to=TOKEN`)],
    ]);

    await UiStateService.set(username, { ...ui!, context: { step: "TRIGGER", draft: d } });
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
    return;
  }

  if (step === "SIZE") {
    const text =
      `📦 *Set Size*\n\n` +
      `Token: *${d.symbol || short(d.token_mint!)}*\n` +
      `Side: *${d.side}*\n\n` +
      (d.side === "BUY"
        ? `Buy size: *${d.amount_sol || 0} SOL*`
        : `Sell: *${d.sell_percent || 100}%*`);

    let rows: any[] = [];
    if (d.side === "BUY") {
      rows = [
        [actionButton("0.5 SOL", `limit_set_amount:v=0.5`), actionButton("1 SOL", `limit_set_amount:v=1`), actionButton("3 SOL", `limit_set_amount:v=3`)],
        [actionButton("5 SOL", `limit_set_amount:v=5`), actionButton("10 SOL", `limit_set_amount:v=10`), actionButton("✏️ Custom", `limit_amount_custom`)],
        [actionButton(`⚙ Slippage: ${(d.slippage_bps || 1000) / 100}%`, `limit_slippage`), actionButton(`⚡ Mode: ${d.priority_mode}`, `limit_mode`), actionButton(`🛡 Shield: ${d.shield_enabled ? "ON" : "OFF"}`, `limit_shield`)],
        [actionButton("🔙 Back", `limit_back:to=TRIGGER`)],
      ];
    } else {
      rows = [
        [actionButton("25%", `limit_set_sellpct:v=25`), actionButton("50%", `limit_set_sellpct:v=50`), actionButton("75%", `limit_set_sellpct:v=75`), actionButton("100%", `limit_set_sellpct:v=100`)],
        [actionButton("✏️ Custom %", `limit_sellpct_custom`)],
        [actionButton(`⚙ Slippage: ${(d.slippage_bps || 1000) / 100}%`, `limit_slippage`), actionButton(`⚡ Mode: ${d.priority_mode}`, `limit_mode`), actionButton(`🛡 Shield: ${d.shield_enabled ? "ON" : "OFF"}`, `limit_shield`)],
        [actionButton("🔙 Back", `limit_back:to=TRIGGER`)],
      ];
    }

    await UiStateService.set(username, { ...ui!, context: { step: "SIZE", draft: d } });
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard(rows) });
    return;
  }

  if (step === "CONFIRM") {
    const trig = d.trigger_type === "MCAP" ? fmtMcap(d.trigger_value!) : fmtUsd(d.trigger_value!);
    const text =
      `✅ *Confirm Limit Order*\n\n` +
      `Token: *${d.symbol || short(d.token_mint!)}*\n` +
      `Side: *${d.side}*\n` +
      `Trigger: *${trig}* (${d.trigger_type})\n` +
      (d.side === "BUY"
        ? `Size: *${d.amount_sol} SOL*\n`
        : `Size: *${d.sell_percent}%*\n`) +
      `\n⚙ Slippage: *${(d.slippage_bps || 1000) / 100}%*\n` +
      `⚡ Mode: *${d.priority_mode}*\n` +
      `🛡 Shield: *${d.shield_enabled ? "ON" : "OFF"}*`;

    const keyboard = buildKeyboard([[actionButton("✅ Create Order", "limit_confirm"), actionButton("❌ Cancel", "limit_cancel")], [actionButton("🔙 Back", `limit_back:to=SIZE` )]]);

    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
    return;
  }
};

export const handleLimitOrdersCallback = async (bot: TelegramBot, callbackQuery: CallbackQuery, data: any): Promise<void> => {
  const msg = callbackQuery.message as any;
  const chatId = msg.chat.id;
  const messageId = msg.message_id;
  const username = callbackQuery.from?.username;
  if (!username) return;

  const ui = await UiStateService.get(username);
  const draft = (ui?.context?.draft || {}) as Draft;

  const cmd = data.command;

  if (cmd === "limit_wizard_start") {
    await UiStateService.set(username, { screen_id: "LIMIT_ORDERS", chat_id: chatId, message_id: messageId, context: { step: "SIDE", draft: {} } });
    return renderWizard(bot, chatId, messageId, username);
  }

  if (cmd === "limit_set_side") {
    draft.side = data.side;
    await UiStateService.set(username, { screen_id: "LIMIT_ORDERS", chat_id: chatId, message_id: messageId, context: { step: "TOKEN", draft } });
    return renderWizard(bot, chatId, messageId, username);
  }

  if (cmd === "limit_toggle_trigger_type") {
    draft.trigger_type = draft.trigger_type === "PRICE" ? "MCAP" : "PRICE";
    await UiStateService.set(username, { ...ui!, context: { step: "TRIGGER", draft } });
    return renderWizard(bot, chatId, messageId, username);
  }

  if (cmd === "limit_trigger_pct") {
    const pct = Number(data.pct || 0);
    const { cur } = await getCurValue(draft.token_mint!, draft.trigger_type || "PRICE");
    const v = cur * (1 + pct / 100);
    draft.trigger_value = v;
    await UiStateService.set(username, { ...ui!, context: { step: "SIZE", draft } });
    return renderWizard(bot, chatId, messageId, username);
  }

  if (cmd === "limit_trigger_custom") {
    await UiStateService.set(username, { ...ui!, context: { step: "TRIGGER_CUSTOM", draft } });
    const label = draft.trigger_type === "MCAP" ? "market cap USD" : "price USD";
    await bot.sendMessage(chatId, `✏️ Send custom trigger ${label}:`);
    return;
  }

  if (cmd === "limit_set_amount") {
    draft.amount_sol = Number(data.v || 0);
    await UiStateService.set(username, { ...ui!, context: { step: "CONFIRM", draft } });
    return renderWizard(bot, chatId, messageId, username);
  }

  if (cmd === "limit_amount_custom") {
    await UiStateService.set(username, { ...ui!, context: { step: "AMOUNT_CUSTOM", draft } });
    await bot.sendMessage(chatId, "✏️ Send buy amount in SOL:");
    return;
  }

  if (cmd === "limit_set_sellpct") {
    draft.sell_percent = Number(data.v || 100);
    await UiStateService.set(username, { ...ui!, context: { step: "CONFIRM", draft } });
    return renderWizard(bot, chatId, messageId, username);
  }

  if (cmd === "limit_sellpct_custom") {
    await UiStateService.set(username, { ...ui!, context: { step: "SELLPCT_CUSTOM", draft } });
    await bot.sendMessage(chatId, "✏️ Send sell percent (1-100):");
    return;
  }

  if (cmd === "limit_slippage") {
    // cycle: 0.5%, 1%, 2%, 5%, 10%
    const opts = [50, 100, 200, 500, 1000];
    const cur = Number(draft.slippage_bps || 1000);
    const idx = opts.indexOf(cur);
    draft.slippage_bps = opts[(idx + 1) % opts.length];
    await UiStateService.set(username, { ...ui!, context: { step: "SIZE", draft } });
    return renderWizard(bot, chatId, messageId, username);
  }

  if (cmd === "limit_mode") {
    draft.priority_mode = modeCycle(draft.priority_mode);
    await UiStateService.set(username, { ...ui!, context: { step: "SIZE", draft } });
    return renderWizard(bot, chatId, messageId, username);
  }

  if (cmd === "limit_shield") {
    draft.shield_enabled = !draft.shield_enabled;
    await UiStateService.set(username, { ...ui!, context: { step: "SIZE", draft } });
    return renderWizard(bot, chatId, messageId, username);
  }

  if (cmd === "limit_back") {
    const to = String(data.to || "SIDE");
    await UiStateService.set(username, { ...ui!, context: { step: to, draft } });
    return renderWizard(bot, chatId, messageId, username);
  }

  if (cmd === "limit_cancel") {
    await UiStateService.clear(username);
    return renderLimitOrdersScreen(bot, chatId, messageId, username);
  }

  if (cmd === "limit_confirm") {
    if (!draft.side || !draft.token_mint || !draft.trigger_value) {
      await UiStateService.clear(username);
      return renderLimitOrdersScreen(bot, chatId, messageId, username);
    }

    await LimitOrderModel.create({
      username,
      side: draft.side,
      token_mint: draft.token_mint,
      symbol: draft.symbol || "",
      trigger_type: draft.trigger_type || "PRICE",
      trigger_value: Number(draft.trigger_value),
      amount_sol: draft.side === "BUY" ? Number(draft.amount_sol || 0) : 0,
      sell_percent: draft.side === "SELL" ? Number(draft.sell_percent || 100) : 0,
      slippage_bps: Number(draft.slippage_bps || 1000),
      priority_mode: draft.priority_mode || "FAST",
      shield_enabled: Boolean(draft.shield_enabled),
      status: "active",
      is_active: true,
      is_paused: false,
      next_check_at: Date.now(),
    });

    await UiStateService.clear(username);
    return renderLimitOrdersScreen(bot, chatId, messageId, username);
  }

  // DETAIL
  if (cmd === "limit_open") {
    const id = String(data.id || "");
    const o: any = await LimitOrderModel.findOne({ _id: id, username }).lean();
    if (!o) return renderLimitOrdersScreen(bot, chatId, messageId, username);

    const trig = o.trigger_type === "MCAP" ? fmtMcap(o.trigger_value) : fmtUsd(o.trigger_value);
    const size = o.side === "BUY" ? `${o.amount_sol} SOL` : `${o.sell_percent}%`;
    const created = o.createdAt ? new Date(o.createdAt).toLocaleString() : "—";
    const text =
      `📈 *Limit Order*\n\n` +
      `Token: *${o.symbol || short(o.token_mint)}*\n` +
      `Side: *${o.side}*\n` +
      `Trigger: *${trig}* (${o.trigger_type})\n` +
      `Size: *${size}*\n` +
      `Status: *${o.is_paused ? "Paused" : "Active"}*\n` +
      `Created: *${created}*`;

    const rows = [
      [actionButton(o.is_paused ? "▶️ Resume" : "⏸ Pause", `limit_toggle:id=${id}`)],
      [actionButton(`⚙ Slippage: ${(o.slippage_bps || 1000)/100}%`, `limit_detail_slippage:id=${id}`), actionButton(`⚡ Mode: ${o.priority_mode || "FAST"}`, `limit_detail_mode:id=${id}`), actionButton(`🛡 Shield: ${o.shield_enabled === false ? "OFF" : "ON"}`, `limit_detail_shield:id=${id}`)],
      [actionButton("✏️ Edit Trigger", `limit_edit_trigger:id=${id}`), actionButton("✏️ Edit Size", `limit_edit_size:id=${id}`)],
      [actionButton("🗑 Cancel", `limit_delete_confirm:id=${id}`)],
      [actionButton("🔙 Back", screenRouteCb("LIMIT_ORDERS")), actionButton("🔄 Refresh", `limit_open:id=${id}`)],
    ];

    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: buildKeyboard(rows) });
    return;
  }

  
  if (cmd === "limit_detail_slippage") {
    const id = String(data.id || "");
    const o: any = await LimitOrderModel.findOne({ _id: id, username }).lean();
    if (!o) return renderLimitOrdersScreen(bot, chatId, messageId, username);
    const opts = [50, 100, 200, 500, 1000];
    const cur = Number(o.slippage_bps || 1000);
    const idx = opts.indexOf(cur);
    const next = opts[(idx + 1) % opts.length];
    await LimitOrderModel.updateOne({ _id: id }, { $set: { slippage_bps: next } });
    return handleLimitOrdersCallback(bot, callbackQuery, { command: "limit_open", id });
  }

  if (cmd === "limit_detail_mode") {
    const id = String(data.id || "");
    const o: any = await LimitOrderModel.findOne({ _id: id, username }).lean();
    if (!o) return renderLimitOrdersScreen(bot, chatId, messageId, username);
    const next = modeCycle(o.priority_mode || "FAST");
    await LimitOrderModel.updateOne({ _id: id }, { $set: { priority_mode: next } });
    return handleLimitOrdersCallback(bot, callbackQuery, { command: "limit_open", id });
  }

  if (cmd === "limit_detail_shield") {
    const id = String(data.id || "");
    const o: any = await LimitOrderModel.findOne({ _id: id, username }).lean();
    if (!o) return renderLimitOrdersScreen(bot, chatId, messageId, username);
    const next = !(o.shield_enabled === false);
    await LimitOrderModel.updateOne({ _id: id }, { $set: { shield_enabled: !next } });
    return handleLimitOrdersCallback(bot, callbackQuery, { command: "limit_open", id });
  }

if (cmd === "limit_toggle") {
    const id = String(data.id || "");
    const o: any = await LimitOrderModel.findOne({ _id: id, username }).lean();
    if (!o) return renderLimitOrdersScreen(bot, chatId, messageId, username);
    await LimitOrderModel.updateOne({ _id: id }, { $set: { is_paused: !o.is_paused, status: !o.is_paused ? "paused" : "active" } });
    return handleLimitOrdersCallback(bot, callbackQuery, { command: "limit_open", id });
  }

  if (cmd === "limit_edit_trigger" || cmd === "limit_edit_size") {
    const id = String(data.id || "");
    const o: any = await LimitOrderModel.findOne({ _id: id, username }).lean();
    if (!o) return renderLimitOrdersScreen(bot, chatId, messageId, username);

    const d: Draft = {
      editingId: id,
      side: o.side,
      token_mint: o.token_mint,
      symbol: o.symbol,
      trigger_type: o.trigger_type,
      trigger_value: o.trigger_value,
      amount_sol: o.amount_sol,
      sell_percent: o.sell_percent,
      slippage_bps: o.slippage_bps,
      priority_mode: o.priority_mode,
      shield_enabled: o.shield_enabled,
    };

    const step = cmd === "limit_edit_trigger" ? "TRIGGER" : "SIZE";
    await UiStateService.set(username, { screen_id: "LIMIT_ORDERS", chat_id: chatId, message_id: messageId, context: { step, draft: d } });
    return renderWizard(bot, chatId, messageId, username);
  }

  if (cmd === "limit_delete_confirm") {
    const id = String(data.id || "");
    const keyboard = buildKeyboard([[actionButton("✅ Yes, cancel", `limit_delete_do:id=${id}`), actionButton("❌ No", `limit_open:id=${id}`)]]);
    await bot.editMessageText("🗑 *Cancel this limit order?*", { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
    return;
  }

  if (cmd === "limit_delete_do") {
    const id = String(data.id || "");
    await LimitOrderModel.updateOne({ _id: id, username }, { $set: { is_active: false, status: "canceled" } });
    return renderLimitOrdersScreen(bot, chatId, messageId, username);
  }
};

export const handleLimitOrdersText = async (bot: TelegramBot, msg: Message, username: string) => {
  const ui = await UiStateService.get(username);
  if (!ui || ui.screen_id !== "LIMIT_ORDERS") return false;

  const chatId = ui.chat_id;
  const messageId = ui.message_id;
  const step = ui.context?.step;
  const d = (ui.context?.draft || {}) as Draft;
  const text = (msg.text || "").trim();
  if (!text) return true;

  const num = Number(text);

  if (step === "TOKEN") {
    // accept mint; symbol resolution happens later
    d.token_mint = text;
    await UiStateService.set(username, { ...ui, context: { step: "TRIGGER", draft: d } });
    await renderWizard(bot, chatId, messageId, username);
    return true;
  }

  if (step === "TRIGGER_CUSTOM") {
    if (!Number.isFinite(num) || num <= 0) {
      await bot.sendMessage(chatId, "❌ Invalid value.");
      return true;
    }
    d.trigger_value = num;
    await UiStateService.set(username, { ...ui, context: { step: "SIZE", draft: d } });
    await renderWizard(bot, chatId, messageId, username);
    return true;
  }

  if (step === "AMOUNT_CUSTOM") {
    if (!Number.isFinite(num) || num <= 0) {
      await bot.sendMessage(chatId, "❌ Invalid amount.");
      return true;
    }
    d.amount_sol = num;
    await UiStateService.set(username, { ...ui, context: { step: "CONFIRM", draft: d } });
    await renderWizard(bot, chatId, messageId, username);
    return true;
  }

  if (step === "SELLPCT_CUSTOM") {
    if (!Number.isFinite(num) || num <= 0 || num > 100) {
      await bot.sendMessage(chatId, "❌ Invalid percent (1-100).");
      return true;
    }
    d.sell_percent = num;
    await UiStateService.set(username, { ...ui, context: { step: "CONFIRM", draft: d } });
    await renderWizard(bot, chatId, messageId, username);
    return true;
  }

  return false;
};
