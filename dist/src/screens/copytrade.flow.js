"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleCopyTradeText = exports.handleCopyTradeCallback = exports.renderCopyTradeSettings = exports.renderCopyTradeDetailScreen = exports.renderCopyTradeListScreen = exports.renderCopyTradeScreen = void 0;
const ui_state_service_1 = require("../services/ui.state.service");
const home_dashboard_1 = require("./home.dashboard");
const ui_helpers_1 = require("./ui.helpers");
const copy_trade_model_1 = require("../models/copy.trade.model");
const short = (a) => (a.length > 10 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);
const renderCopyTradeScreen = async (bot, chatId, messageId, username) => {
    const items = await copy_trade_model_1.CopyTradeModel.find({ username }).sort({ createdAt: -1 }).limit(25).lean();
    let text = "🧠 *Copy Trade*\n\n";
    text += "Copy trades from any wallet with smart risk controls.\n";
    text += "Engine is active ✅ (monitors every 5 seconds)\n\n";
    if (!items.length) {
        text += "No copy targets yet.";
    }
    else {
        text += `*Your Targets* (${items.length} total)\n`;
        items.forEach((t, i) => {
            const status = t.is_paused ? "⏸" : t.is_active ? "🟢" : "🔴";
            const mode = t.copy_mode === "PROPORTIONAL" ? `${t.copy_percent || 100}%` : `${t.copy_amount_sol || 0.5}Ø`;
            const name = t.wallet_name ? `*${t.wallet_name}*` : short(t.target_wallet);
            text += `\n${status} ${name}`;
            text += `\n  • Mode: ${mode}  • Max Pos: ${t.max_position_sol || 5}Ø  • Max Open: ${t.max_open_positions || 5}`;
        });
    }
    const rows = [
        [(0, ui_helpers_1.actionButton)("➕ Add Wallet", "copy_add")],
    ];
    if (items.length > 0) {
        rows.push([(0, ui_helpers_1.actionButton)("📊 View Details", "copy_list")]);
    }
    rows.push([(0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("COPY_TRADE")), (0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD"))]);
    const keyboard = (0, ui_helpers_1.buildKeyboard)(rows);
    await bot.editMessageText(text, {
        chat_id: chatId,
        message_id: messageId,
        parse_mode: "Markdown",
        reply_markup: keyboard,
    });
};
exports.renderCopyTradeScreen = renderCopyTradeScreen;
const renderCopyTradeListScreen = async (bot, chatId, messageId, username) => {
    const items = await copy_trade_model_1.CopyTradeModel.find({ username }).sort({ createdAt: -1 }).limit(25).lean();
    let text = "🧠 *Copy Trade Wallets*\n\n";
    if (!items.length) {
        text += "No wallets added yet.";
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("➕ Add Wallet", "copy_add"), (0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("COPY_TRADE"))]]);
        await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
    const rows = [];
    items.forEach((t) => {
        const name = t.wallet_name || short(t.target_wallet);
        const status = t.is_paused ? "⏸" : "🟢";
        rows.push([(0, ui_helpers_1.actionButton)(`${status} ${name}`, `copy_open:id=${t._id}`)]);
    });
    rows.push([(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("COPY_TRADE"))]);
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: (0, ui_helpers_1.buildKeyboard)(rows) });
};
exports.renderCopyTradeListScreen = renderCopyTradeListScreen;
const renderCopyTradeDetailScreen = async (bot, chatId, messageId, username, walletId) => {
    const wallet = await copy_trade_model_1.CopyTradeModel.findOne({ _id: walletId, username }).lean();
    if (!wallet)
        return (0, exports.renderCopyTradeScreen)(bot, chatId, messageId, username);
    const status = wallet.is_paused ? "⏸ PAUSED" : wallet.is_active ? "🟢 ACTIVE" : "🔴 INACTIVE";
    const mode = wallet.copy_mode === "PROPORTIONAL" ? `${wallet.copy_percent || 100}%` : `${wallet.copy_amount_sol || 0.5} SOL`;
    const created = wallet.createdAt ? new Date(wallet.createdAt).toLocaleString() : "—";
    const lastExec = wallet.last_execution ? new Date(wallet.last_execution).toLocaleString() : "Never";
    const activeCount = wallet.active_copies_count || 0;
    let text = `🧠 *Wallet Details*\n\n` +
        `📍 Address: \`${wallet.target_wallet}\`\n` +
        `📝 Name: *${wallet.wallet_name || "Unnamed"}*\n\n` +
        `📊 *Settings*\n` +
        `Mode: *${wallet.copy_mode || "FIXED"}*  → ${mode}\n` +
        `Max Position: *${wallet.max_position_sol || 5}* SOL\n` +
        `Max Open: *${wallet.max_open_positions || 5}* positions\n` +
        `Auto-Close: *${wallet.auto_sell_on_close ? "YES" : "NO"}*\n\n` +
        `🔍 *Status*\n` +
        `State: ${status}\n` +
        `Active Copies: *${activeCount}*\n` +
        `Created: ${created}\n` +
        `Last Exec: ${lastExec}`;
    const keyboard = (0, ui_helpers_1.buildKeyboard)([
        [(0, ui_helpers_1.actionButton)(wallet.is_paused ? "▶️ Resume" : "⏸ Pause", `copy_toggle_pause:id=${walletId}`)],
        [(0, ui_helpers_1.actionButton)("⚙ Settings", `copy_settings:id=${walletId}`), (0, ui_helpers_1.actionButton)("✏️ Edit Name", `copy_edit_name:id=${walletId}`)],
        [(0, ui_helpers_1.actionButton)("🗑 Remove", `copy_delete_confirm:id=${walletId}`)],
        [(0, ui_helpers_1.actionButton)("🔙 Back", "copy_list"), (0, ui_helpers_1.actionButton)("🔄 Refresh", `copy_open:id=${walletId}`)],
    ]);
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
};
exports.renderCopyTradeDetailScreen = renderCopyTradeDetailScreen;
const renderCopyTradeSettings = async (bot, chatId, messageId, username, walletId) => {
    const wallet = await copy_trade_model_1.CopyTradeModel.findOne({ _id: walletId, username }).lean();
    if (!wallet)
        return (0, exports.renderCopyTradeScreen)(bot, chatId, messageId, username);
    const name = wallet.wallet_name || short(wallet.target_wallet);
    const mode = wallet.copy_mode || "FIXED";
    const amount = wallet.copy_amount_sol || 0.5;
    const percent = wallet.copy_percent || 100;
    let text = `⚙ *Copy Settings*\n\n` +
        `Wallet: *${name}*\n\n` +
        `💰 *Copy Mode & Amount*\n` +
        `Mode: *${mode}*\n`;
    if (mode === "FIXED") {
        text += `Amount: *${amount} SOL*\n`;
    }
    else {
        text += `Proportion: *${percent}%*\n`;
    }
    text +=
        `\n📋 *Risk Controls*\n` +
            `Max Position: *${wallet.max_position_sol || 5}* SOL\n` +
            `Max Open Orders: *${wallet.max_open_positions || 5}*\n` +
            `Auto-Sell on Original Close: *${wallet.auto_sell_on_close ? "YES" : "NO"}*`;
    const keyboard = (0, ui_helpers_1.buildKeyboard)([
        [(0, ui_helpers_1.actionButton)(`📊 Mode: ${mode}`, `copy_toggle_mode:id=${walletId}`)],
        mode === "FIXED"
            ? [(0, ui_helpers_1.actionButton)(`💰 Amount: ${amount}Ø`, `copy_edit_amount:id=${walletId}`), (0, ui_helpers_1.actionButton)("✏️ Custom", `copy_amount_custom:id=${walletId}`)]
            : [(0, ui_helpers_1.actionButton)(`📈 Ratio: ${percent}%`, `copy_edit_percent:id=${walletId}`), (0, ui_helpers_1.actionButton)("✏️ Custom", `copy_percent_custom:id=${walletId}`)],
        [(0, ui_helpers_1.actionButton)(`📈 Max Pos: ${wallet.max_position_sol || 5}Ø`, `copy_edit_max_pos:id=${walletId}`)],
        [(0, ui_helpers_1.actionButton)(`🔢 Max Open: ${wallet.max_open_positions || 5}`, `copy_edit_max_open:id=${walletId}`)],
        [(0, ui_helpers_1.actionButton)(`🔄 Auto-Close: ${wallet.auto_sell_on_close ? "ON" : "OFF"}`, `copy_toggle_autoclose:id=${walletId}`)],
        [(0, ui_helpers_1.actionButton)("🔙 Back", `copy_open:id=${walletId}`)],
    ]);
    await bot.editMessageText(text, { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
};
exports.renderCopyTradeSettings = renderCopyTradeSettings;
const handleCopyTradeCallback = async (bot, callbackQuery, data) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const messageId = msg.message_id;
    const username = callbackQuery.from?.username;
    if (!username)
        return;
    const cmd = data.command;
    if (cmd === "copy_add") {
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "WALLET", draft: {} },
        });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("❌ Cancel", (0, home_dashboard_1.screenRouteCb)("COPY_TRADE"))]]);
        await bot.editMessageText("🧠 *Copy Trade*\n\n📍 Paste wallet address to copy from:", {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: "Markdown",
            reply_markup: keyboard,
        });
        return;
    }
    if (cmd === "copy_list") {
        await (0, exports.renderCopyTradeListScreen)(bot, chatId, messageId, username);
        return;
    }
    if (cmd === "copy_open") {
        const id = String(data.id || "");
        await (0, exports.renderCopyTradeDetailScreen)(bot, chatId, messageId, username, id);
        return;
    }
    if (cmd === "copy_settings") {
        const id = String(data.id || "");
        await (0, exports.renderCopyTradeSettings)(bot, chatId, messageId, username, id);
        return;
    }
    if (cmd === "copy_toggle_pause") {
        const id = String(data.id || "");
        const wallet = await copy_trade_model_1.CopyTradeModel.findOne({ _id: id, username }).lean();
        if (!wallet)
            return (0, exports.renderCopyTradeScreen)(bot, chatId, messageId, username);
        await copy_trade_model_1.CopyTradeModel.updateOne({ _id: id }, { $set: { is_paused: !wallet.is_paused, status: !wallet.is_paused ? "paused" : "active" } });
        await (0, exports.renderCopyTradeDetailScreen)(bot, chatId, messageId, username, id);
        return;
    }
    if (cmd === "copy_toggle_mode") {
        const id = String(data.id || "");
        const wallet = await copy_trade_model_1.CopyTradeModel.findOne({ _id: id, username }).lean();
        if (!wallet)
            return (0, exports.renderCopyTradeScreen)(bot, chatId, messageId, username);
        const newMode = wallet.copy_mode === "FIXED" ? "PROPORTIONAL" : "FIXED";
        await copy_trade_model_1.CopyTradeModel.updateOne({ _id: id }, { $set: { copy_mode: newMode } });
        await (0, exports.renderCopyTradeSettings)(bot, chatId, messageId, username, id);
        return;
    }
    if (cmd === "copy_toggle_autoclose") {
        const id = String(data.id || "");
        const wallet = await copy_trade_model_1.CopyTradeModel.findOne({ _id: id, username }).lean();
        if (!wallet)
            return (0, exports.renderCopyTradeScreen)(bot, chatId, messageId, username);
        await copy_trade_model_1.CopyTradeModel.updateOne({ _id: id }, { $set: { auto_sell_on_close: !wallet.auto_sell_on_close } });
        await (0, exports.renderCopyTradeSettings)(bot, chatId, messageId, username, id);
        return;
    }
    if (cmd === "copy_edit_name") {
        const id = String(data.id || "");
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "EDIT_NAME", draft: { editingId: id } },
        });
        await bot.sendMessage(chatId, "✏️ Send new name for this wallet:");
        return;
    }
    if (cmd === "copy_edit_amount") {
        const id = String(data.id || "");
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "EDIT_AMOUNT", draft: { editingId: id } },
        });
        await bot.sendMessage(chatId, "💰 Send copy amount in SOL (0.1-50):");
        return;
    }
    if (cmd === "copy_amount_custom") {
        const id = String(data.id || "");
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "EDIT_AMOUNT", draft: { editingId: id } },
        });
        await bot.sendMessage(chatId, "💰 Send custom copy amount in SOL (0.1-50):");
        return;
    }
    if (cmd === "copy_edit_percent") {
        const id = String(data.id || "");
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "EDIT_PERCENT", draft: { editingId: id } },
        });
        await bot.sendMessage(chatId, "📈 Send copy percentage (10-200%):");
        return;
    }
    if (cmd === "copy_percent_custom") {
        const id = String(data.id || "");
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "EDIT_PERCENT", draft: { editingId: id } },
        });
        await bot.sendMessage(chatId, "📈 Send custom copy percentage (10-200%):");
        return;
    }
    if (cmd === "copy_edit_max_pos") {
        const id = String(data.id || "");
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "EDIT_MAX_POS", draft: { editingId: id } },
        });
        await bot.sendMessage(chatId, "📈 Send max position size in SOL (2-50):");
        return;
    }
    if (cmd === "copy_edit_max_open") {
        const id = String(data.id || "");
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "EDIT_MAX_OPEN", draft: { editingId: id } },
        });
        await bot.sendMessage(chatId, "🔢 Send max open positions (1-20):");
        return;
    }
    if (cmd === "copy_delete_confirm") {
        const id = String(data.id || "");
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("✅ Yes, remove", `copy_delete_do:id=${id}`), (0, ui_helpers_1.actionButton)("❌ No", `copy_open:id=${id}`)]]);
        await bot.editMessageText("🗑 *Remove this wallet from copy trade?*", { chat_id: chatId, message_id: messageId, parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
    if (cmd === "copy_delete_do") {
        const id = String(data.id || "");
        await copy_trade_model_1.CopyTradeModel.updateOne({ _id: id, username }, { $set: { is_active: false, status: "removed" } });
        await (0, exports.renderCopyTradeScreen)(bot, chatId, messageId, username);
        return;
    }
    if (cmd === "copy_confirm") {
        const ui = await ui_state_service_1.UiStateService.get(username);
        const draft = (ui?.context?.draft || {});
        if (!draft.target_wallet) {
            await (0, exports.renderCopyTradeScreen)(bot, chatId, messageId, username);
            return;
        }
        await copy_trade_model_1.CopyTradeModel.updateOne({ username, target_wallet: draft.target_wallet }, {
            $setOnInsert: {
                is_active: true,
                is_paused: false,
                wallet_name: draft.wallet_name || "",
                copy_mode: draft.copy_mode || "FIXED",
                copy_amount_sol: draft.copy_amount_sol || 0.5,
                copy_percent: draft.copy_percent || 100,
                max_position_sol: draft.max_position_sol || 5,
                max_open_positions: draft.max_open_positions || 5,
                auto_sell_on_close: draft.auto_sell_on_close || false,
                last_seen_signature: "",
                last_execution: null,
                active_copies_count: 0,
            },
        }, { upsert: true });
        await ui_state_service_1.UiStateService.clear(username);
        await (0, exports.renderCopyTradeScreen)(bot, chatId, messageId, username);
        return;
    }
    if (cmd === "copy_cancel") {
        await ui_state_service_1.UiStateService.clear(username);
        await (0, exports.renderCopyTradeScreen)(bot, chatId, messageId, username);
        return;
    }
    // Add flow steps
    if (cmd === "copy_skip_name") {
        const ui = await ui_state_service_1.UiStateService.get(username);
        const draft = (ui?.context?.draft || {});
        draft.wallet_name = "";
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "COPY_MODE", draft },
        });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([
            [(0, ui_helpers_1.actionButton)("💰 Fixed Amount", "copy_mode_fixed"), (0, ui_helpers_1.actionButton)("📈 Proportional %", "copy_mode_prop")],
            [(0, ui_helpers_1.actionButton)("❌ Cancel", "copy_cancel")],
        ]);
        await bot.sendMessage(chatId, "⚙️ *Choose copy mode:*", { parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
    if (cmd === "copy_mode_fixed") {
        const ui = await ui_state_service_1.UiStateService.get(username);
        const draft = (ui?.context?.draft || {});
        draft.copy_mode = "FIXED";
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "COPY_AMOUNT", draft },
        });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("❌ Cancel", "copy_cancel")]]);
        await bot.sendMessage(chatId, "💰 *How much SOL to copy per trade?* (0.1-50)", { parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
    if (cmd === "copy_mode_prop") {
        const ui = await ui_state_service_1.UiStateService.get(username);
        const draft = (ui?.context?.draft || {});
        draft.copy_mode = "PROPORTIONAL";
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "COPY_PERCENT", draft },
        });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("❌ Cancel", "copy_cancel")]]);
        await bot.sendMessage(chatId, "📈 *Copy what % of the target trades?* (10-200%)", { parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
    if (cmd === "copy_set_max_pos") {
        const ui = await ui_state_service_1.UiStateService.get(username);
        const draft = (ui?.context?.draft || {});
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "COPY_MAX_POS", draft },
        });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("❌ Cancel", "copy_cancel")]]);
        await bot.sendMessage(chatId, "📈 *Max position size per token?* (2-50 SOL)", { parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
    if (cmd === "copy_set_max_open") {
        const ui = await ui_state_service_1.UiStateService.get(username);
        const draft = (ui?.context?.draft || {});
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "COPY_TRADE",
            chat_id: chatId,
            message_id: messageId,
            context: { step: "COPY_MAX_OPEN", draft },
        });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("❌ Cancel", "copy_cancel")]]);
        await bot.sendMessage(chatId, "🔢 *Max open positions at once?* (1-20)", { parse_mode: "Markdown", reply_markup: keyboard });
        return;
    }
};
exports.handleCopyTradeCallback = handleCopyTradeCallback;
const handleCopyTradeText = async (bot, msg, username) => {
    const ui = await ui_state_service_1.UiStateService.get(username);
    if (!ui || ui.screen_id !== "COPY_TRADE")
        return false;
    const chatId = ui.chat_id;
    const messageId = ui.message_id;
    const step = ui.context?.step;
    const draft = (ui.context?.draft || {});
    const text = (msg.text || "").trim();
    if (!text)
        return true;
    if (step === "WALLET") {
        if (text.length < 32 || text.length > 60) {
            await bot.sendMessage(chatId, "❌ Invalid wallet. Paste a valid Solana address.");
            return true;
        }
        draft.target_wallet = text;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "WALLET_NAME", draft } });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("⏭️ Skip", "copy_skip_name"), (0, ui_helpers_1.actionButton)("❌ Cancel", "copy_cancel")]]);
        await bot.sendMessage(chatId, "📝 *Give this wallet a name (optional):*\n\nor skip to use address.", { parse_mode: "Markdown", reply_markup: keyboard });
        return true;
    }
    if (step === "WALLET_NAME") {
        const name = text.substring(0, 30);
        draft.wallet_name = name;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "COPY_MODE", draft } });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([
            [(0, ui_helpers_1.actionButton)("💰 Fixed Amount", "copy_mode_fixed"), (0, ui_helpers_1.actionButton)("📈 Proportional %", "copy_mode_prop")],
            [(0, ui_helpers_1.actionButton)("❌ Cancel", "copy_cancel")],
        ]);
        await bot.sendMessage(chatId, `✅ Wallet name: *${name}*\n\n⚙️ Choose copy mode:`, { parse_mode: "Markdown", reply_markup: keyboard });
        return true;
    }
    if (step === "EDIT_NAME") {
        const newName = text.substring(0, 30);
        const id = draft.editingId;
        if (id) {
            await copy_trade_model_1.CopyTradeModel.updateOne({ _id: id, username }, { $set: { wallet_name: newName } });
            await ui_state_service_1.UiStateService.clear(username);
            await bot.sendMessage(chatId, "✅ Wallet name updated.");
            const fakeCb = { message: { chat: { id: chatId }, message_id: messageId }, from: { username } };
            await (0, exports.handleCopyTradeCallback)(bot, fakeCb, { command: "copy_open", id });
        }
        return true;
    }
    if (step === "EDIT_AMOUNT") {
        const num = Number(text);
        if (Number.isNaN(num) || num <= 0 || num > 50) {
            await bot.sendMessage(chatId, "❌ Enter a valid amount (0.1-50 SOL).");
            return true;
        }
        const id = draft.editingId;
        if (id) {
            await copy_trade_model_1.CopyTradeModel.updateOne({ _id: id, username }, { $set: { copy_amount_sol: num } });
            await ui_state_service_1.UiStateService.clear(username);
            await bot.sendMessage(chatId, `✅ Copy amount updated to ${num} SOL.`);
            const fakeCb = { message: { chat: { id: chatId }, message_id: messageId }, from: { username } };
            await (0, exports.handleCopyTradeCallback)(bot, fakeCb, { command: "copy_open", id });
        }
        return true;
    }
    if (step === "EDIT_PERCENT") {
        const num = Number(text);
        if (Number.isNaN(num) || num < 10 || num > 200) {
            await bot.sendMessage(chatId, "❌ Enter a valid percentage (10-200%).");
            return true;
        }
        const id = draft.editingId;
        if (id) {
            await copy_trade_model_1.CopyTradeModel.updateOne({ _id: id, username }, { $set: { copy_percent: num } });
            await ui_state_service_1.UiStateService.clear(username);
            await bot.sendMessage(chatId, `✅ Copy ratio updated to ${num}%.`);
            const fakeCb = { message: { chat: { id: chatId }, message_id: messageId }, from: { username } };
            await (0, exports.handleCopyTradeCallback)(bot, fakeCb, { command: "copy_open", id });
        }
        return true;
    }
    if (step === "EDIT_MAX_POS") {
        const num = Number(text);
        if (Number.isNaN(num) || num < 2 || num > 50) {
            await bot.sendMessage(chatId, "❌ Enter a valid max position (2-50 SOL).");
            return true;
        }
        const id = draft.editingId;
        if (id) {
            await copy_trade_model_1.CopyTradeModel.updateOne({ _id: id, username }, { $set: { max_position_sol: num } });
            await ui_state_service_1.UiStateService.clear(username);
            await bot.sendMessage(chatId, `✅ Max position updated to ${num} SOL.`);
            const fakeCb = { message: { chat: { id: chatId }, message_id: messageId }, from: { username } };
            await (0, exports.handleCopyTradeCallback)(bot, fakeCb, { command: "copy_open", id });
        }
        return true;
    }
    if (step === "EDIT_MAX_OPEN") {
        const num = Number(text);
        if (Number.isNaN(num) || num < 1 || num > 20) {
            await bot.sendMessage(chatId, "❌ Enter a valid max open positions (1-20).");
            return true;
        }
        const id = draft.editingId;
        if (id) {
            await copy_trade_model_1.CopyTradeModel.updateOne({ _id: id, username }, { $set: { max_open_positions: num } });
            await ui_state_service_1.UiStateService.clear(username);
            await bot.sendMessage(chatId, `✅ Max open positions updated to ${num}.`);
            const fakeCb = { message: { chat: { id: chatId }, message_id: messageId }, from: { username } };
            await (0, exports.handleCopyTradeCallback)(bot, fakeCb, { command: "copy_open", id });
        }
        return true;
    }
    if (step === "COPY_AMOUNT") {
        const num = Number(text);
        if (Number.isNaN(num) || num <= 0 || num > 50) {
            await bot.sendMessage(chatId, "❌ Enter a valid amount (0.1-50 SOL).");
            return true;
        }
        draft.copy_amount_sol = num;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "COPY_MAX_POS", draft } });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("⏭️ Next", "copy_set_max_pos"), (0, ui_helpers_1.actionButton)("❌ Cancel", "copy_cancel")]]);
        await bot.sendMessage(chatId, `✅ Copy amount: *${num} SOL*\n\n📈 Set max position per token:`, { parse_mode: "Markdown", reply_markup: keyboard });
        return true;
    }
    if (step === "COPY_PERCENT") {
        const num = Number(text);
        if (Number.isNaN(num) || num < 10 || num > 200) {
            await bot.sendMessage(chatId, "❌ Enter a valid percentage (10-200%).");
            return true;
        }
        draft.copy_percent = num;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "COPY_MAX_POS", draft } });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("⏭️ Next", "copy_set_max_pos"), (0, ui_helpers_1.actionButton)("❌ Cancel", "copy_cancel")]]);
        await bot.sendMessage(chatId, `✅ Copy ratio: *${num}%*\n\n📈 Set max position per token:`, { parse_mode: "Markdown", reply_markup: keyboard });
        return true;
    }
    if (step === "COPY_MAX_POS") {
        const num = Number(text);
        if (Number.isNaN(num) || num < 2 || num > 50) {
            await bot.sendMessage(chatId, "❌ Enter a valid max position (2-50 SOL).");
            return true;
        }
        draft.max_position_sol = num;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "COPY_MAX_OPEN", draft } });
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("⏭️ Next", "copy_set_max_open"), (0, ui_helpers_1.actionButton)("❌ Cancel", "copy_cancel")]]);
        await bot.sendMessage(chatId, `✅ Max position: *${num} SOL*\n\n🔢 Set max open positions (1-20):`, { parse_mode: "Markdown", reply_markup: keyboard });
        return true;
    }
    if (step === "COPY_MAX_OPEN") {
        const num = Number(text);
        if (Number.isNaN(num) || num < 1 || num > 20) {
            await bot.sendMessage(chatId, "❌ Enter a valid max open positions (1-20).");
            return true;
        }
        draft.max_open_positions = num;
        await ui_state_service_1.UiStateService.set(username, { ...ui, context: { step: "COPY_CONFIRM", draft } });
        const mode = draft.copy_mode === "PROPORTIONAL" ? `${draft.copy_percent || 100}%` : `${draft.copy_amount_sol || 0.5}Ø`;
        const confirmText = `✅ *Review Settings*\n\n` +
            `📍 Wallet: *${draft.wallet_name || short(draft.target_wallet)}*\n` +
            `💰 Mode: *${draft.copy_mode || "FIXED"}* → ${mode}\n` +
            `📈 Max Pos: *${num} SOL*\n` +
            `🔢 Max Open: *${draft.max_open_positions}*\n` +
            `🔄 Auto-Close: *${draft.auto_sell_on_close ? "YES" : "NO"}*`;
        const keyboard = (0, ui_helpers_1.buildKeyboard)([[(0, ui_helpers_1.actionButton)("✅ Create", "copy_confirm"), (0, ui_helpers_1.actionButton)("❌ Cancel", "copy_cancel")]]);
        await bot.sendMessage(chatId, confirmText, { parse_mode: "Markdown", reply_markup: keyboard });
        return true;
    }
    return true;
};
exports.handleCopyTradeText = handleCopyTradeText;
