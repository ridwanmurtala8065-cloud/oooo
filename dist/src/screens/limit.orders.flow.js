"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleLimitOrdersText = exports.handleLimitOrdersCallback = exports.renderLimitOrdersScreen = void 0;
const ui_state_service_1 = require("../services/ui.state.service");
const home_dashboard_1 = require("./home.dashboard");
const limit_order_model_1 = require("../models/limit.order.model");
const token_metadata_1 = require("../services/token.metadata");
const ui_helpers_1 = require("./ui.helpers");
const user_trade_setting_service_1 = require("../services/user.trade.setting.service");
const short = (m) => (m.length > 10 ? `${m.slice(0, 4)}…${m.slice(-4)}` : m);
const modeCycle = (m) => {
    const cur = String(m || "FAST").toUpperCase();
    if (cur === "FAST")
        return "TURBO";
    if (cur === "TURBO")
        return "ULTRA";
    if (cur === "ULTRA")
        return "CUSTOM";
    return "FAST";
};
const fmtUsd = (n) => {
    if (!Number.isFinite(n) || n <= 0)
        return "—";
    if (n >= 1)
        return `$${n.toFixed(4)}`;
    return `$${n.toPrecision(4)}`;
};
const fmtMcap = (n) => {
    if (!Number.isFinite(n) || n <= 0)
        return "—";
    if (n >= 1e9)
        return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6)
        return `$${(n / 1e6).toFixed(2)}M`;
    if (n >= 1e3)
        return `$${(n / 1e3).toFixed(2)}K`;
    return `$${n.toFixed(2)}`;
};
const getCurValue = async (mint, t) => {
    const ov = await token_metadata_1.TokenService.getTokenOverview(mint);
    const price = Number(ov?.price || 0);
    const mcap = Number(ov?.market_cap || ov?.mcap || 0);
    const symbol = String(ov?.symbol || "").toUpperCase() || short(mint);
    const cur = t === "MCAP" ? mcap : price;
    return { symbol, price, mcap, cur };
};
const renderLimitOrdersScreen = async (bot, chatId, messageId, username) => {
    const orders = await limit_order_model_1.LimitOrderModel.find({ username, is_active: true }).sort({ createdAt: -1 }).limit(25).lean();
    let text = "📈 *Limit Orders*\n\n";
    if (!orders.length) {
        text += "You have no active limit orders.";
    }
    else {
        text += "*Active Orders*\n";
        orders.forEach((o, i) => {
            const side = o.side === "BUY" ? "🟢 BUY" : "🔴 SELL";
            const trig = o.trigger_type === "MCAP" ? fmtMcap(o.trigger_value) : fmtUsd(o.trigger_value);
            const t = `${side} ${o.symbol || short(o.token_mint)} @ ${trig}`;
            text += `\n${i + 1}. ${t}`;
        });
    }
    const rows = [];
    rows.push([(0, ui_helpers_1.actionButton)("➕ Create Limit", "limit_wizard_start")]);
    if (orders.length) {
        rows.push(...orders.map((o) => [
            (0, ui_helpers_1.actionButton)(`${o.side === "BUY" ? "🟢 BUY" : "🔴 SELL"} ${o.symbol || short(o.token_mint)} @ ${o.trigger_type === "MCAP" ? fmtMcap(o.trigger_value) : fmtUsd(o.trigger_value)}`, `limit_open:id=${String(o._id)}`),
        ]));
    }
    rows.push([(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("LIMIT_ORDERS"))]);
    await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: (0, ui_helpers_1.buildKeyboard)(rows),
    });
};
exports.renderLimitOrdersScreen = renderLimitOrdersScreen;
const renderWizard = async (bot, chatId, messageId, username) => {
    const ui = await ui_state_service_1.UiStateService.get(username);
    const step = ui?.context?.step;
    const d = (ui?.context?.draft || {});
    // default settings from user
    if (!d.slippage_bps) {
        const s = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(username);
        d.slippage_bps = Number(s?.slippage || 10) * 100;
    }
    if (!d.priority_mode) {
        d.priority_mode = "FAST";
    }
    if (typeof d.shield_enabled !== "boolean")
        d.shield_enabled = true;
    if (!d.trigger_type)
        d.trigger_type = "PRICE";
    if (step === "SIDE") {
        const text = "📈 *Create Limit Order*\n\nPick side:";
        const keyboard = (0, ui_helpers_1.buildKeyboard)([
            [(0, ui_helpers_1.actionButton)("🟢 Buy Limit", `limit_set_side:side=BUY`), (0, ui_helpers_1.actionButton)("🔴 Sell Limit", `limit_set_side:side=SELL`)],
            [(0, ui_helpers_1.actionButton)("❌ Cancel", "limit_cancel")],
        ]);
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
    if (step === "TOKEN") {
        const text = "🪙 *Pick Token*\n\nPaste token mint / symbol:";
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("🔙 Back", `limit_back:to=SIDE`)]]);
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
    if (step === "TRIGGER") {
        const { symbol, price, mcap, cur } = await getCurValue(d.token_mint, d.trigger_type);
        d.symbol = symbol;
        const curLabel = d.trigger_type === "MCAP" ? `Current MC: ${fmtMcap(mcap)}` : `Current Price: ${fmtUsd(price)}`;
        const text = `🎯 *Set Trigger*\n\n` +
            `Token: *${symbol}*\n` +
            `${curLabel}\n\n` +
            `Mode: *${d.trigger_type}*`;
        const presets = d.side === "BUY" ? [-5, -10, -20] : [5, 10, 20];
        const keyboard = (0, ui_helpers_1.buildKeyboard)([
            [(0, ui_helpers_1.actionButton)(`📊 Trigger: ${d.trigger_type === "PRICE" ? "Price" : "MC"}`, `limit_toggle_trigger_type`), (0, ui_helpers_1.actionButton)("✏️ Custom", `limit_trigger_custom`)],
            [(0, ui_helpers_1.actionButton)(`🎯 ${presets[0] > 0 ? "+" : ""}${presets[0]}%`, `limit_trigger_pct:pct=${presets[0]}`), (0, ui_helpers_1.actionButton)(`🎯 ${presets[1] > 0 ? "+" : ""}${presets[1]}%`, `limit_trigger_pct:pct=${presets[1]}`), (0, ui_helpers_1.actionButton)(`🎯 ${presets[2] > 0 ? "+" : ""}${presets[2]}%`, `limit_trigger_pct:pct=${presets[2]}`)],
            [(0, ui_helpers_1.actionButton)("🔙 Back", `limit_back:to=TOKEN`)],
        ]);
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "TRIGGER", draft: d } });
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
    if (step === "SIZE") {
        const text = `📦 *Set Size*\n\n` +
            `Token: *${d.symbol || short(d.token_mint)}*\n` +
            `Side: *${d.side}*\n\n` +
            (d.side === "BUY"
                ? `Buy size: *${d.amount_sol || 0} SOL*`
                : `Sell: *${d.sell_percent || 100}%*`);
        let rows = [];
        if (d.side === "BUY") {
            rows = [
                [(0, ui_helpers_1.actionButton)("0.5 SOL", `limit_set_amount:v=0.5`), (0, ui_helpers_1.actionButton)("1 SOL", `limit_set_amount:v=1`), (0, ui_helpers_1.actionButton)("3 SOL", `limit_set_amount:v=3`)],
                [(0, ui_helpers_1.actionButton)("5 SOL", `limit_set_amount:v=5`), (0, ui_helpers_1.actionButton)("10 SOL", `limit_set_amount:v=10`), (0, ui_helpers_1.actionButton)("✏️ Custom", `limit_amount_custom`)],
                [(0, ui_helpers_1.actionButton)(`⚙ Slippage: ${(d.slippage_bps || 1000) / 100}%`, `limit_slippage`), (0, ui_helpers_1.actionButton)(`⚡ Mode: ${d.priority_mode}`, `limit_mode`), (0, ui_helpers_1.actionButton)(`🛡 Shield: ${d.shield_enabled ? "ON" : "OFF"}`, `limit_shield`)],
                [(0, ui_helpers_1.actionButton)("🔙 Back", `limit_back:to=TRIGGER`)],
            ];
        }
        else {
            rows = [
                [(0, ui_helpers_1.actionButton)("25%", `limit_set_sellpct:v=25`), (0, ui_helpers_1.actionButton)("50%", `limit_set_sellpct:v=50`), (0, ui_helpers_1.actionButton)("75%", `limit_set_sellpct:v=75`), (0, ui_helpers_1.actionButton)("100%", `limit_set_sellpct:v=100`)],
                [(0, ui_helpers_1.actionButton)("✏️ Custom %", `limit_sellpct_custom`)],
                [(0, ui_helpers_1.actionButton)(`⚙ Slippage: ${(d.slippage_bps || 1000) / 100}%`, `limit_slippage`), (0, ui_helpers_1.actionButton)(`⚡ Mode: ${d.priority_mode}`, `limit_mode`), (0, ui_helpers_1.actionButton)(`🛡 Shield: ${d.shield_enabled ? "ON" : "OFF"}`, `limit_shield`)],
                [(0, ui_helpers_1.actionButton)("🔙 Back", `limit_back:to=TRIGGER`)],
            ];
        }
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "SIZE", draft: d } });
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
        return;
    }
    if (step === "CONFIRM") {
        const trig = d.trigger_type === "MCAP" ? fmtMcap(d.trigger_value) : fmtUsd(d.trigger_value);
        const text = `✅ *Confirm Limit Order*\n\n` +
            `Token: *${d.symbol || short(d.token_mint)}*\n` +
            `Side: *${d.side}*\n` +
            `Trigger: *${trig}* (${d.trigger_type})\n` +
            (d.side === "BUY"
                ? `Size: *${d.amount_sol} SOL*\n`
                : `Size: *${d.sell_percent}%*\n`) +
            `\n⚙ Slippage: *${(d.slippage_bps || 1000) / 100}%*\n` +
            `⚡ Mode: *${d.priority_mode}*\n` +
            `🛡 Shield: *${d.shield_enabled ? "ON" : "OFF"}*`;
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("✅ Create Order", "limit_confirm"), (0, ui_helpers_1.actionButton)("❌ Cancel", "limit_cancel")], [(0, ui_helpers_1.actionButton)("🔙 Back", `limit_back:to=SIZE`)]]);
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
};
const handleLimitOrdersCallback = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const messageId = msg.message_id;
    const username = callbackQuery.from?.username;
    if (!username)
        return;
    const ui = await ui_state_service_1.UiStateService.get(username);
    const draft = (ui?.context?.draft || {});
    const cmd = data.command;
    if (cmd === "limit_wizard_start") {
        await ui_state_service_1.UiStateService.set(username, { screen_id: "LIMIT_ORDERS", chat_id: chatId, message_id: messageId, context: { step: "SIDE", draft: {} } });
        return renderWizard(bot, chatId, messageId, username);
    }
    if (cmd === "limit_set_side") {
        draft.side = data.side;
        await ui_state_service_1.UiStateService.set(username, { screen_id: "LIMIT_ORDERS", chat_id: chatId, message_id: messageId, context: { step: "TOKEN", draft } });
        return renderWizard(bot, chatId, messageId, username);
    }
    if (cmd === "limit_toggle_trigger_type") {
        draft.trigger_type = draft.trigger_type === "PRICE" ? "MCAP" : "PRICE";
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "TRIGGER", draft } });
        return renderWizard(bot, chatId, messageId, username);
    }
    if (cmd === "limit_trigger_pct") {
        const pct = Number(data.pct || 0);
        const { cur } = await getCurValue(draft.token_mint, draft.trigger_type || "PRICE");
        const v = cur * (1 + pct / 100);
        draft.trigger_value = v;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "SIZE", draft } });
        return renderWizard(bot, chatId, messageId, username);
    }
    if (cmd === "limit_trigger_custom") {
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "TRIGGER_CUSTOM", draft } });
        const label = draft.trigger_type === "MCAP" ? "market cap USD" : "price USD";
        await bot.sendMessage(chatId, `✏️ Send custom trigger ${label}:`);
        return;
    }
    if (cmd === "limit_set_amount") {
        draft.amount_sol = Number(data.v || 0);
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "CONFIRM", draft } });
        return renderWizard(bot, chatId, messageId, username);
    }
    if (cmd === "limit_amount_custom") {
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "AMOUNT_CUSTOM", draft } });
        await bot.sendMessage(chatId, "✏️ Send buy amount in SOL:");
        return;
    }
    if (cmd === "limit_set_sellpct") {
        draft.sell_percent = Number(data.v || 100);
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "CONFIRM", draft } });
        return renderWizard(bot, chatId, messageId, username);
    }
    if (cmd === "limit_sellpct_custom") {
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "SELLPCT_CUSTOM", draft } });
        await bot.sendMessage(chatId, "✏️ Send sell percent (1-100):");
        return;
    }
    if (cmd === "limit_slippage") {
        // cycle: 0.5%, 1%, 2%, 5%, 10%
        const opts = [50, 100, 200, 500, 1000];
        const cur = Number(draft.slippage_bps || 1000);
        const idx = opts.indexOf(cur);
        draft.slippage_bps = opts[(idx + 1) % opts.length];
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "SIZE", draft } });
        return renderWizard(bot, chatId, messageId, username);
    }
    if (cmd === "limit_mode") {
        draft.priority_mode = modeCycle(draft.priority_mode);
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "SIZE", draft } });
        return renderWizard(bot, chatId, messageId, username);
    }
    if (cmd === "limit_shield") {
        draft.shield_enabled = !draft.shield_enabled;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "SIZE", draft } });
        return renderWizard(bot, chatId, messageId, username);
    }
    if (cmd === "limit_back") {
        const to = String(data.to || "SIDE");
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: to, draft } });
        return renderWizard(bot, chatId, messageId, username);
    }
    if (cmd === "limit_cancel") {
        await ui_state_service_1.UiStateService.clear(username);
        return (0, exports.renderLimitOrdersScreen)(bot, chatId, messageId, username);
    }
    if (cmd === "limit_confirm") {
        if (!draft.side || !draft.token_mint || !draft.trigger_value) {
            await ui_state_service_1.UiStateService.clear(username);
            return (0, exports.renderLimitOrdersScreen)(bot, chatId, messageId, username);
        }
        await limit_order_model_1.LimitOrderModel.create({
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
        await ui_state_service_1.UiStateService.clear(username);
        return (0, exports.renderLimitOrdersScreen)(bot, chatId, messageId, username);
    }
    // DETAIL
    if (cmd === "limit_open") {
        const id = String(data.id || "");
        const o = await limit_order_model_1.LimitOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderLimitOrdersScreen)(bot, chatId, messageId, username);
        const trig = o.trigger_type === "MCAP" ? fmtMcap(o.trigger_value) : fmtUsd(o.trigger_value);
        const size = o.side === "BUY" ? `${o.amount_sol} SOL` : `${o.sell_percent}%`;
        const created = o.createdAt ? new Date(o.createdAt).toLocaleString() : "—";
        const text = `📈 *Limit Order*\n\n` +
            `Token: *${o.symbol || short(o.token_mint)}*\n` +
            `Side: *${o.side}*\n` +
            `Trigger: *${trig}* (${o.trigger_type})\n` +
            `Size: *${size}*\n` +
            `Status: *${o.is_paused ? "Paused" : "Active"}*\n` +
            `Created: *${created}*`;
        const rows = [
            [(0, ui_helpers_1.actionButton)(o.is_paused ? "▶️ Resume" : "⏸ Pause", `limit_toggle:id=${id}`)],
            [(0, ui_helpers_1.actionButton)(`⚙ Slippage: ${(o.slippage_bps || 1000) / 100}%`, `limit_detail_slippage:id=${id}`), (0, ui_helpers_1.actionButton)(`⚡ Mode: ${o.priority_mode || "FAST"}`, `limit_detail_mode:id=${id}`), (0, ui_helpers_1.actionButton)(`🛡 Shield: ${o.shield_enabled === false ? "OFF" : "ON"}`, `limit_detail_shield:id=${id}`)],
            [(0, ui_helpers_1.actionButton)("✏️ Edit Trigger", `limit_edit_trigger:id=${id}`), (0, ui_helpers_1.actionButton)("✏️ Edit Size", `limit_edit_size:id=${id}`)],
            [(0, ui_helpers_1.actionButton)("🗑 Cancel", `limit_delete_confirm:id=${id}`)],
            [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("LIMIT_ORDERS")), (0, ui_helpers_1.actionButton)("🔄 Refresh", `limit_open:id=${id}`)],
        ];
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
        return;
    }
    if (cmd === "limit_detail_slippage") {
        const id = String(data.id || "");
        const o = await limit_order_model_1.LimitOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderLimitOrdersScreen)(bot, chatId, messageId, username);
        const opts = [50, 100, 200, 500, 1000];
        const cur = Number(o.slippage_bps || 1000);
        const idx = opts.indexOf(cur);
        const next = opts[(idx + 1) % opts.length];
        await limit_order_model_1.LimitOrderModel.updateOne({ _id: id }, { $set: { slippage_bps: next } });
        return (0, exports.handleLimitOrdersCallback)(bot, callbackQuery, { command: "limit_open", id });
    }
    if (cmd === "limit_detail_mode") {
        const id = String(data.id || "");
        const o = await limit_order_model_1.LimitOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderLimitOrdersScreen)(bot, chatId, messageId, username);
        const next = modeCycle(o.priority_mode || "FAST");
        await limit_order_model_1.LimitOrderModel.updateOne({ _id: id }, { $set: { priority_mode: next } });
        return (0, exports.handleLimitOrdersCallback)(bot, callbackQuery, { command: "limit_open", id });
    }
    if (cmd === "limit_detail_shield") {
        const id = String(data.id || "");
        const o = await limit_order_model_1.LimitOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderLimitOrdersScreen)(bot, chatId, messageId, username);
        const next = !(o.shield_enabled === false);
        await limit_order_model_1.LimitOrderModel.updateOne({ _id: id }, { $set: { shield_enabled: !next } });
        return (0, exports.handleLimitOrdersCallback)(bot, callbackQuery, { command: "limit_open", id });
    }
    if (cmd === "limit_toggle") {
        const id = String(data.id || "");
        const o = await limit_order_model_1.LimitOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderLimitOrdersScreen)(bot, chatId, messageId, username);
        await limit_order_model_1.LimitOrderModel.updateOne({ _id: id }, { $set: { is_paused: !o.is_paused, status: !o.is_paused ? "paused" : "active" } });
        return (0, exports.handleLimitOrdersCallback)(bot, callbackQuery, { command: "limit_open", id });
    }
    if (cmd === "limit_edit_trigger" || cmd === "limit_edit_size") {
        const id = String(data.id || "");
        const o = await limit_order_model_1.LimitOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderLimitOrdersScreen)(bot, chatId, messageId, username);
        const d = {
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
        await ui_state_service_1.UiStateService.set(username, { screen_id: "LIMIT_ORDERS", chat_id: chatId, message_id: messageId, context: { step, draft: d } });
        return renderWizard(bot, chatId, messageId, username);
    }
    if (cmd === "limit_delete_confirm") {
        const id = String(data.id || "");
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("✅ Yes, cancel", `limit_delete_do:id=${id}`), (0, ui_helpers_1.actionButton)("❌ No", `limit_open:id=${id}`)]]);
        await bot.editMessageText("🗑 *Cancel this limit order?*", { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
    if (cmd === "limit_delete_do") {
        const id = String(data.id || "");
        await limit_order_model_1.LimitOrderModel.updateOne({ _id: id, username }, { $set: { is_active: false, status: "canceled" } });
        return (0, exports.renderLimitOrdersScreen)(bot, chatId, messageId, username);
    }
};
exports.handleLimitOrdersCallback = handleLimitOrdersCallback;
const handleLimitOrdersText = async (bot, msg, username) => {
    const ui = await ui_state_service_1.UiStateService.get(username);
    if (!ui || ui.screen_id !== "LIMIT_ORDERS")
        return false;
    const chatId = ui.chat_id;
    const messageId = ui.message_id;
    const step = ui.context?.step;
    const d = (ui.context?.draft || {});
    const text = (msg.text || "").trim();
    if (!text)
        return true;
    const num = Number(text);
    if (step === "TOKEN") {
        // accept mint; symbol resolution happens later
        d.token_mint = text;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "TRIGGER", draft: d } });
        await renderWizard(bot, chatId, messageId, username);
        return true;
    }
    if (step === "TRIGGER_CUSTOM") {
        if (!Number.isFinite(num) || num <= 0) {
            await bot.sendMessage(chatId, "❌ Invalid value.");
            return true;
        }
        d.trigger_value = num;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "SIZE", draft: d } });
        await renderWizard(bot, chatId, messageId, username);
        return true;
    }
    if (step === "AMOUNT_CUSTOM") {
        if (!Number.isFinite(num) || num <= 0) {
            await bot.sendMessage(chatId, "❌ Invalid amount.");
            return true;
        }
        d.amount_sol = num;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "CONFIRM", draft: d } });
        await renderWizard(bot, chatId, messageId, username);
        return true;
    }
    if (step === "SELLPCT_CUSTOM") {
        if (!Number.isFinite(num) || num <= 0 || num > 100) {
            await bot.sendMessage(chatId, "❌ Invalid percent (1-100).");
            return true;
        }
        d.sell_percent = num;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "CONFIRM", draft: d } });
        await renderWizard(bot, chatId, messageId, username);
        return true;
    }
    return false;
};
exports.handleLimitOrdersText = handleLimitOrdersText;
