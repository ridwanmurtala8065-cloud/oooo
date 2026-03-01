"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleDcaText = exports.handleDcaCallback = exports.renderDcaWizard = exports.renderDcaOrdersScreen = void 0;
const ui_state_service_1 = require("../services/ui.state.service");
const home_dashboard_1 = require("./home.dashboard");
const ui_helpers_1 = require("./ui.helpers");
const dca_order_model_1 = require("../models/dca.order.model");
const token_metadata_1 = require("../services/token.metadata");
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
const renderDcaOrdersScreen = async (bot, chatId, messageId, username) => {
    const items = await dca_order_model_1.DcaOrderModel.find({ username, is_active: true }).sort({ createdAt: -1 }).limit(25).lean();
    let text = "🔄 *DCA Orders*\n\n";
    if (!items.length) {
        text += "You have no active DCA orders.";
    }
    else {
        text += "*Active DCA*\n";
        items.forEach((o, i) => {
            const status = o.status === "paused" ? "⏸" : "🟢";
            const sym = o.symbol || short(o.token_mint);
            const done = `${o.executed_orders || 0}/${o.max_orders || 0 || "∞"}`;
            const meta = o.side === "BUY"
                ? `${o.amount_per_order_sol} SOL every ${o.interval_min}m (${done})`
                : `${o.percent_per_slice}% every ${o.interval_min}m (${done})`;
            text += `\n${i + 1}. ${status} ${o.side} ${sym} — ${meta}`;
        });
    }
    const rows = [
        [(0, ui_helpers_1.actionButton)("➕ Create DCA", "dca_wizard_start")],
        ...(items.length ? items.map((o) => [(0, ui_helpers_1.actionButton)(`🔄 ${o.side} ${o.symbol || short(o.token_mint)} — ${o.interval_min}m`, `dca_open:id=${String(o._id)}`)]) : []),
        [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("DCA_ORDERS"))],
    ];
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
};
exports.renderDcaOrdersScreen = renderDcaOrdersScreen;
const renderDcaWizard = async (bot, chatId, messageId, username) => {
    const ui = await ui_state_service_1.UiStateService.get(username);
    const step = ui?.context?.step;
    const d = (ui?.context?.draft || {});
    if (!d.slippage_bps) {
        const s = await user_trade_setting_service_1.UserTradeSettingService.getSlippage(username);
        d.slippage_bps = Number(s?.slippage || 10) * 100;
    }
    if (!d.priority_mode)
        d.priority_mode = "FAST";
    if (typeof d.shield_enabled !== "boolean")
        d.shield_enabled = true;
    if (step === "SIDE") {
        const text = "🔄 *Create DCA*\n\nPick direction:";
        const rows = [
            [(0, ui_helpers_1.actionButton)("🔄 DCA Buy", `dca_set_side:side=BUY`), (0, ui_helpers_1.actionButton)("🔄 DCA Sell", `dca_set_side:side=SELL`)],
            [(0, ui_helpers_1.actionButton)("❌ Cancel", "dca_cancel")],
        ];
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
        return;
    }
    if (step === "TOKEN") {
        const text = "🪙 *Pick Token*\n\nPaste token mint:";
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("🔙 Back", `dca_back:to=SIDE`)]]) });
        return;
    }
    if (step === "AMOUNT") {
        let sym = d.symbol || short(d.token_mint);
        try {
            const ov = await token_metadata_1.TokenService.getTokenOverview(d.token_mint);
            sym = String(ov?.symbol || sym).toUpperCase();
            d.symbol = sym;
        }
        catch { }
        const text = `💰 *Budget / Size*\n\n` +
            `Token: *${sym}*\n` +
            `Side: *${d.side}*\n\n` +
            (d.side === "BUY"
                ? `Amount per order: *${d.amount_per_order_sol || 0} SOL*\nTotal budget: *${d.total_budget_sol || 0} SOL*`
                : `Percent per slice: *${d.percent_per_slice || 25}%*\nMax orders: *${typeof d.max_orders === "number" ? (d.max_orders === 0 ? "∞" : d.max_orders) : "∞"}*`);
        const rows = d.side === "BUY"
            ? [
                [(0, ui_helpers_1.actionButton)("0.1", `dca_set_amt:v=0.1`), (0, ui_helpers_1.actionButton)("0.2", `dca_set_amt:v=0.2`), (0, ui_helpers_1.actionButton)("0.5", `dca_set_amt:v=0.5`), (0, ui_helpers_1.actionButton)("1", `dca_set_amt:v=1`)],
                [(0, ui_helpers_1.actionButton)("✏️ Custom Amount", `dca_amt_custom`)],
                [(0, ui_helpers_1.actionButton)("Budget 1", `dca_set_budget:v=1`), (0, ui_helpers_1.actionButton)("3", `dca_set_budget:v=3`), (0, ui_helpers_1.actionButton)("5", `dca_set_budget:v=5`), (0, ui_helpers_1.actionButton)("10", `dca_set_budget:v=10`)],
                [(0, ui_helpers_1.actionButton)("✏️ Custom Budget", `dca_budget_custom`)],
                [(0, ui_helpers_1.actionButton)("Next ➡️", `dca_next:to=FREQ`)],
                [(0, ui_helpers_1.actionButton)("🔙 Back", `dca_back:to=TOKEN`)],
            ]
            : [
                [(0, ui_helpers_1.actionButton)("10%", `dca_set_pct:v=10`), (0, ui_helpers_1.actionButton)("20%", `dca_set_pct:v=20`), (0, ui_helpers_1.actionButton)("25%", `dca_set_pct:v=25`), (0, ui_helpers_1.actionButton)("✏️ Custom", `dca_pct_custom`)],
                [(0, ui_helpers_1.actionButton)("Max 10", `dca_set_max:v=10`), (0, ui_helpers_1.actionButton)("25", `dca_set_max:v=25`), (0, ui_helpers_1.actionButton)("50", `dca_set_max:v=50`), (0, ui_helpers_1.actionButton)("∞", `dca_set_max:v=0`)],
                [(0, ui_helpers_1.actionButton)("Next ➡️", `dca_next:to=FREQ`)],
                [(0, ui_helpers_1.actionButton)("🔙 Back", `dca_back:to=TOKEN`)],
            ];
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "AMOUNT", draft: d } });
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
        return;
    }
    if (step === "FREQ") {
        const text = `⏱ *Frequency*\n\nEvery: *${d.interval_min || 10} min*`;
        const rows = [
            [(0, ui_helpers_1.actionButton)("1m", `dca_set_freq:v=1`), (0, ui_helpers_1.actionButton)("5m", `dca_set_freq:v=5`), (0, ui_helpers_1.actionButton)("10m", `dca_set_freq:v=10`), (0, ui_helpers_1.actionButton)("30m", `dca_set_freq:v=30`), (0, ui_helpers_1.actionButton)("1h", `dca_set_freq:v=60`)],
            [(0, ui_helpers_1.actionButton)("✏️ Custom", `dca_freq_custom`)],
            [(0, ui_helpers_1.actionButton)(`⚙ Slippage: ${(d.slippage_bps || 1000) / 100}%`, `dca_slippage`), (0, ui_helpers_1.actionButton)(`⚡ Mode: ${d.priority_mode}`, `dca_mode`), (0, ui_helpers_1.actionButton)(`🛡 Shield: ${d.shield_enabled ? "ON" : "OFF"}`, `dca_shield`)],
            [(0, ui_helpers_1.actionButton)("Next ➡️", `dca_next:to=CONFIRM`)],
            [(0, ui_helpers_1.actionButton)("🔙 Back", `dca_back:to=AMOUNT`)],
        ];
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "FREQ", draft: d } });
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
        return;
    }
    if (step === "CONFIRM") {
        const maxOrdersLabel = typeof d.max_orders === "number" ? (d.max_orders === 0 ? "∞" : d.max_orders) : "∞";
        const text = `✅ *Confirm DCA*\n\n` +
            `Token: *${d.symbol || short(d.token_mint)}*\n` +
            `Side: *${d.side}*\n` +
            (d.side === "BUY"
                ? `Amount/order: *${d.amount_per_order_sol} SOL*\nBudget: *${d.total_budget_sol} SOL*\n`
                : `Slice: *${d.percent_per_slice}%*\nMax orders: *${maxOrdersLabel}*\n`) +
            `Interval: *${d.interval_min} min*\n\n` +
            `⚙ Slippage: *${(d.slippage_bps || 1000) / 100}%*\n` +
            `⚡ Mode: *${d.priority_mode}*\n` +
            `🛡 Shield: *${d.shield_enabled ? "ON" : "OFF"}*`;
        const rows = [[(0, ui_helpers_1.actionButton)("✅ Create DCA", "dca_confirm"), (0, ui_helpers_1.actionButton)("❌ Cancel", "dca_cancel")], [(0, ui_helpers_1.actionButton)("🔙 Back", `dca_back:to=FREQ`)]];
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
        return;
    }
};
exports.renderDcaWizard = renderDcaWizard;
const handleDcaCallback = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const messageId = msg.message_id;
    const username = callbackQuery.from?.username;
    if (!username)
        return;
    const ui = await ui_state_service_1.UiStateService.get(username);
    const d = (ui?.context?.draft || {});
    const cmd = data.command;
    if (cmd === "dca_wizard_start") {
        await ui_state_service_1.UiStateService.set(username, { screen_id: "DCA_ORDERS", chat_id: chatId, message_id: messageId, context: { step: "SIDE", draft: {} } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_set_side") {
        d.side = data.side;
        await ui_state_service_1.UiStateService.set(username, { screen_id: "DCA_ORDERS", chat_id: chatId, message_id: messageId, context: { step: "TOKEN", draft: d } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_next" || cmd === "dca_back") {
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: String(data.to), draft: d } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_set_amt") {
        d.amount_per_order_sol = Number(data.v);
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "AMOUNT", draft: d } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_set_budget") {
        d.total_budget_sol = Number(data.v);
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "AMOUNT", draft: d } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_set_pct") {
        d.percent_per_slice = Number(data.v);
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "AMOUNT", draft: d } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_set_max") {
        d.max_orders = Number(data.v);
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "AMOUNT", draft: d } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_amt_custom") {
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "AMT_CUSTOM", draft: d } });
        await bot.sendMessage(chatId, "✏️ Send amount per order in SOL:");
        return;
    }
    if (cmd === "dca_budget_custom") {
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "BUDGET_CUSTOM", draft: d } });
        await bot.sendMessage(chatId, "✏️ Send total budget in SOL:");
        return;
    }
    if (cmd === "dca_pct_custom") {
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "PCT_CUSTOM", draft: d } });
        await bot.sendMessage(chatId, "✏️ Send percent per slice (1-100):");
        return;
    }
    if (cmd === "dca_set_freq") {
        d.interval_min = Number(data.v);
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "FREQ", draft: d } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_freq_custom") {
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "FREQ_CUSTOM", draft: d } });
        await bot.sendMessage(chatId, "✏️ Send interval in minutes (e.g. 10):");
        return;
    }
    if (cmd === "dca_slippage") {
        const opts = [50, 100, 200, 500, 1000];
        const cur = Number(d.slippage_bps || 1000);
        const idx = opts.indexOf(cur);
        d.slippage_bps = opts[(idx + 1) % opts.length];
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "FREQ", draft: d } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_mode") {
        d.priority_mode = modeCycle(d.priority_mode);
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "FREQ", draft: d } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_shield") {
        d.shield_enabled = !d.shield_enabled;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "FREQ", draft: d } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_cancel") {
        await ui_state_service_1.UiStateService.clear(username);
        return (0, exports.renderDcaOrdersScreen)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_confirm") {
        if (!d.side || !d.token_mint || !d.interval_min) {
            await ui_state_service_1.UiStateService.clear(username);
            return (0, exports.renderDcaOrdersScreen)(bot, chatId, messageId, username);
        }
        // defaults
        if (d.side === "BUY") {
            if (!d.amount_per_order_sol)
                d.amount_per_order_sol = 0.2;
            if (!d.total_budget_sol)
                d.total_budget_sol = 1;
            const maxOrders = Math.floor((d.total_budget_sol || 0) / (d.amount_per_order_sol || 1));
            d.max_orders = maxOrders > 0 ? maxOrders : 0;
        }
        else {
            if (!d.percent_per_slice)
                d.percent_per_slice = 25;
            if (typeof d.max_orders !== "number")
                d.max_orders = 0;
        }
        await dca_order_model_1.DcaOrderModel.create({
            username,
            side: d.side,
            token_mint: d.token_mint,
            symbol: d.symbol || "",
            amount_per_order_sol: Number(d.amount_per_order_sol || 0),
            total_budget_sol: Number(d.total_budget_sol || 0),
            percent_per_slice: Number(d.percent_per_slice || 25),
            interval_min: Number(d.interval_min),
            max_orders: Number(d.max_orders || 0),
            executed_orders: 0,
            spent_so_far_sol: 0,
            slippage_bps: Number(d.slippage_bps || 1000),
            priority_mode: d.priority_mode || "FAST",
            shield_enabled: Boolean(d.shield_enabled),
            status: "active",
            is_active: true,
            is_paused: false,
            next_run_at: Date.now() + Number(d.interval_min) * 60 * 1000,
        });
        await ui_state_service_1.UiStateService.clear(username);
        return (0, exports.renderDcaOrdersScreen)(bot, chatId, messageId, username);
    }
    // Detail manage
    if (cmd === "dca_open") {
        const id = String(data.id || "");
        const o = await dca_order_model_1.DcaOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderDcaOrdersScreen)(bot, chatId, messageId, username);
        const next = o.next_run_at ? new Date(o.next_run_at).toLocaleString() : "—";
        const done = `${o.executed_orders || 0}/${o.max_orders || 0 || "∞"}`;
        const meta = o.side === "BUY"
            ? `Amount/order: *${o.amount_per_order_sol} SOL*\nBudget: *${o.total_budget_sol} SOL*\nDone: *${done}*`
            : `Slice: *${o.percent_per_slice}%*\nDone: *${done}*`;
        const text = `🔄 *DCA Detail*\n\n` +
            `Token: *${o.symbol || short(o.token_mint)}*\n` +
            `Side: *${o.side}*\n` +
            `${meta}\n` +
            `Interval: *${o.interval_min} min*\n` +
            `Next run: *${next}*\n\n` +
            `Status: *${o.status === "paused" ? "Paused" : "Active"}*`;
        const rows = [
            [(0, ui_helpers_1.actionButton)(o.status === "paused" ? "▶️ Resume" : "⏸ Pause", `dca_toggle:id=${id}`)],
            [(0, ui_helpers_1.actionButton)(`⚙ Slippage: ${(o.slippage_bps || 1000) / 100}%`, `dca_detail_slippage:id=${id}`), (0, ui_helpers_1.actionButton)(`⚡ Mode: ${o.priority_mode || "FAST"}`, `dca_detail_mode:id=${id}`), (0, ui_helpers_1.actionButton)(`🛡 Shield: ${o.shield_enabled === false ? "OFF" : "ON"}`, `dca_detail_shield:id=${id}`)],
            [(0, ui_helpers_1.actionButton)("✏️ Edit Amount", `dca_edit_amount:id=${id}`), (0, ui_helpers_1.actionButton)("✏️ Edit Interval", `dca_edit_interval:id=${id}`)],
            [(0, ui_helpers_1.actionButton)("🗑 Cancel", `dca_delete_confirm:id=${id}`)],
            [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("DCA_ORDERS")), (0, ui_helpers_1.actionButton)("🔄 Refresh", `dca_open:id=${id}`)],
        ];
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
        return;
    }
    if (cmd === "dca_detail_slippage") {
        const id = String(data.id || "");
        const o = await dca_order_model_1.DcaOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderDcaOrdersScreen)(bot, chatId, messageId, username);
        const opts = [50, 100, 200, 500, 1000];
        const cur = Number(o.slippage_bps || 1000);
        const idx = opts.indexOf(cur);
        const next = opts[(idx + 1) % opts.length];
        await dca_order_model_1.DcaOrderModel.updateOne({ _id: id }, { $set: { slippage_bps: next } });
        return (0, exports.handleDcaCallback)(bot, callbackQuery, { command: "dca_open", id });
    }
    if (cmd === "dca_detail_mode") {
        const id = String(data.id || "");
        const o = await dca_order_model_1.DcaOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderDcaOrdersScreen)(bot, chatId, messageId, username);
        const next = modeCycle(o.priority_mode || "FAST");
        await dca_order_model_1.DcaOrderModel.updateOne({ _id: id }, { $set: { priority_mode: next } });
        return (0, exports.handleDcaCallback)(bot, callbackQuery, { command: "dca_open", id });
    }
    if (cmd === "dca_detail_shield") {
        const id = String(data.id || "");
        const o = await dca_order_model_1.DcaOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderDcaOrdersScreen)(bot, chatId, messageId, username);
        const next = !(o.shield_enabled === false);
        await dca_order_model_1.DcaOrderModel.updateOne({ _id: id }, { $set: { shield_enabled: !next } });
        return (0, exports.handleDcaCallback)(bot, callbackQuery, { command: "dca_open", id });
    }
    if (cmd === "dca_toggle") {
        const id = String(data.id || "");
        const o = await dca_order_model_1.DcaOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderDcaOrdersScreen)(bot, chatId, messageId, username);
        const paused = o.status !== "paused";
        await dca_order_model_1.DcaOrderModel.updateOne({ _id: id }, { $set: { status: paused ? "paused" : "active", is_paused: paused, next_run_at: Date.now() + Number(o.interval_min) * 60 * 1000 } });
        return (0, exports.handleDcaCallback)(bot, callbackQuery, { command: "dca_open", id });
    }
    if (cmd === "dca_edit_amount" || cmd === "dca_edit_interval") {
        const id = String(data.id || "");
        const o = await dca_order_model_1.DcaOrderModel.findOne({ _id: id, username }).lean();
        if (!o)
            return (0, exports.renderDcaOrdersScreen)(bot, chatId, messageId, username);
        const d2 = {
            editingId: id,
            side: o.side,
            token_mint: o.token_mint,
            symbol: o.symbol,
            amount_per_order_sol: o.amount_per_order_sol,
            total_budget_sol: o.total_budget_sol,
            percent_per_slice: o.percent_per_slice,
            interval_min: o.interval_min,
            max_orders: o.max_orders,
            slippage_bps: o.slippage_bps,
            priority_mode: o.priority_mode,
            shield_enabled: o.shield_enabled,
        };
        const step = cmd === "dca_edit_amount" ? "AMOUNT" : "FREQ";
        await ui_state_service_1.UiStateService.set(username, { screen_id: "DCA_ORDERS", chat_id: chatId, message_id: messageId, context: { step, draft: d2 } });
        return (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
    }
    if (cmd === "dca_delete_confirm") {
        const id = String(data.id || "");
        const rows = [[(0, ui_helpers_1.actionButton)("✅ Yes, cancel", `dca_delete_do:id=${id}`), (0, ui_helpers_1.actionButton)("❌ No", `dca_open:id=${id}`)]];
        await bot.editMessageText("🗑 *Cancel this DCA order?*", { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
        return;
    }
    if (cmd === "dca_delete_do") {
        const id = String(data.id || "");
        await dca_order_model_1.DcaOrderModel.updateOne({ _id: id, username }, { $set: { is_active: false, status: "canceled" } });
        return (0, exports.renderDcaOrdersScreen)(bot, chatId, messageId, username);
    }
};
exports.handleDcaCallback = handleDcaCallback;
const handleDcaText = async (bot, msg, username) => {
    const ui = await ui_state_service_1.UiStateService.get(username);
    if (!ui || ui.screen_id !== "DCA_ORDERS")
        return false;
    const chatId = ui.chat_id;
    const messageId = ui.message_id;
    const step = ui.context?.step;
    const d = (ui.context?.draft || {});
    const t = (msg.text || "").trim();
    const n = Number(t);
    if (step === "TOKEN") {
        d.token_mint = t;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "AMOUNT", draft: d } });
        await (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
        return true;
    }
    if (step === "AMT_CUSTOM") {
        if (!Number.isFinite(n) || n <= 0) {
            await bot.sendMessage(chatId, "❌ Invalid amount.");
            return true;
        }
        d.amount_per_order_sol = n;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "AMOUNT", draft: d } });
        await (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
        return true;
    }
    if (step === "BUDGET_CUSTOM") {
        if (!Number.isFinite(n) || n <= 0) {
            await bot.sendMessage(chatId, "❌ Invalid budget.");
            return true;
        }
        d.total_budget_sol = n;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "AMOUNT", draft: d } });
        await (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
        return true;
    }
    if (step === "PCT_CUSTOM") {
        if (!Number.isFinite(n) || n <= 0 || n > 100) {
            await bot.sendMessage(chatId, "❌ Invalid percent (1-100).");
            return true;
        }
        d.percent_per_slice = n;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "AMOUNT", draft: d } });
        await (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
        return true;
    }
    if (step === "FREQ_CUSTOM") {
        if (!Number.isFinite(n) || n <= 0) {
            await bot.sendMessage(chatId, "❌ Invalid interval.");
            return true;
        }
        d.interval_min = n;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "FREQ", draft: d } });
        await (0, exports.renderDcaWizard)(bot, chatId, messageId, username);
        return true;
    }
    return false;
};
exports.handleDcaText = handleDcaText;
