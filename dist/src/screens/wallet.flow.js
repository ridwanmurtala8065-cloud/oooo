"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleWalletsCallbacks = exports.renderWalletsScreen = exports.renderWalletDeleteSelection = void 0;
const home_dashboard_1 = require("./home.dashboard");
const wallet_service_1 = require("../services/wallet.service");
const ui_helpers_1 = require("./ui.helpers");
const ui_state_service_1 = require("../services/ui.state.service");
const pin_service_1 = require("../services/pin.service");
const editOrSend = async (bot, chatId, messageId, text, keyboard) => {
    try {
        await bot.editMessageText(text, {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: "Markdown",
            reply_markup: keyboard,
            disable_web_page_preview: true,
        });
    }
    catch {
        await bot.sendMessage(chatId, text, {
            parse_mode: "Markdown",
            reply_markup: keyboard,
            disable_web_page_preview: true,
        });
    }
};
const short = (a) => (a ? `${a.slice(0, 4)}...${a.slice(-4)}` : "—");
const renderWalletDeleteSelection = async (bot, chatId, messageId, username) => {
    const { wallets, activeId } = await wallet_service_1.WalletService.getWallets(username);
    const rows = [];
    rows.push(...wallets.filter((w) => wallets.length > 1).map((w) => [(0, ui_helpers_1.actionButton)(`${w.id === activeId ? "✅ Active" : "🗑 Delete"} • ${w.name} (${short(w.address)})`, `cmd:wallet_delete_do:walletId=${w.id}`)]));
    rows.push([(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("WALLETS", "OPEN")), (0, ui_helpers_1.actionButton)("🔄 Refresh", "wallet_delete_open")]);
    await editOrSend(bot, chatId, messageId, `🗑 *Delete Wallet*\n\nSelect a wallet to delete:`, (0, ui_helpers_1.buildKeyboard)(rows));
};
exports.renderWalletDeleteSelection = renderWalletDeleteSelection;
const renderWalletsScreen = async (bot, chatId, messageId, username) => {
    const { wallets, activeId } = await wallet_service_1.WalletService.getWallets(username);
    const active = wallets.find((w) => w.id === activeId) || wallets[0];
    const lines = wallets.map((w, i) => {
        const mark = w.id === active?.id ? "✅" : "▫️";
        return `${mark} ${i + 1}. *${w.name}* — \`${short(w.address)}\``;
    });
    const text = [
        "👛 *Wallets*",
        "",
        `Active: \`${active?.address || "—"}\``,
        "",
        lines.length ? lines.join("\n") : "_No wallets found_",
        "",
        "_Press & hold any address to copy it_",
    ].join("\n");
    const rows2 = [
        [(0, ui_helpers_1.actionButton)("➖ Copy Active Address", "wallet_copy")],
        [(0, ui_helpers_1.actionButton)("➕ Create Wallet", (0, home_dashboard_1.screenRouteCb)("WALLETS", "CREATE"))],
        [(0, ui_helpers_1.actionButton)("🔄 Switch Wallet", (0, home_dashboard_1.screenRouteCb)("WALLETS", "SWITCH"))],
        [(0, ui_helpers_1.actionButton)("📤 Export Private Key", (0, home_dashboard_1.screenRouteCb)("WALLETS", "EXPORT"))],
        [(0, ui_helpers_1.actionButton)("🗑 Delete Wallet", (0, home_dashboard_1.screenRouteCb)("WALLETS", "DELETE"))],
        [(0, ui_helpers_1.actionButton)("🔐 Set/Change PIN", (0, home_dashboard_1.screenRouteCb)("WALLETS", "PIN"))],
        [(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("HOME_DASHBOARD")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("WALLETS", "REFRESH"))],
    ];
    await editOrSend(bot, chatId, messageId, text, (0, ui_helpers_1.buildKeyboard)(rows2));
};
exports.renderWalletsScreen = renderWalletsScreen;
const handleWalletsCallbacks = async (bot, callbackMessage, data) => {
    const chatId = callbackMessage.chat.id;
    const messageId = callbackMessage.message_id;
    const username = callbackMessage.chat.username;
    if (!username)
        return;
    const action = (data.action || "OPEN").toUpperCase();
    if (action === "OPEN" || action === "REFRESH") {
        await (0, exports.renderWalletsScreen)(bot, chatId, messageId, username);
        return;
    }
    if (action === "CREATE") {
        const w = await wallet_service_1.WalletService.createWallet(username, "Wallet");
        await (0, exports.renderWalletsScreen)(bot, chatId, messageId, username);
        await bot.sendMessage(chatId, `✅ New wallet created\n\nAddress: \`${w.address}\``, { parse_mode: "Markdown" });
        return;
    }
    if (action === "SWITCH") {
        const { wallets, activeId } = await wallet_service_1.WalletService.getWallets(username);
        const rows3 = [];
        rows3.push(...wallets.map((w) => [(0, ui_helpers_1.actionButton)(`${w.id === activeId ? "✅" : "▫️"} ${w.name} (${short(w.address)})`, `cmd:wallet_switch:walletId=${w.id}`)]));
        rows3.push([(0, ui_helpers_1.actionButton)("🔙 Back", (0, home_dashboard_1.screenRouteCb)("WALLETS", "OPEN")), (0, ui_helpers_1.actionButton)("🔄 Refresh", (0, home_dashboard_1.screenRouteCb)("WALLETS", "SWITCH"))]);
        await editOrSend(bot, chatId, messageId, "🔄 *Switch Wallet*\n\nSelect a wallet:", (0, ui_helpers_1.buildKeyboard)(rows3));
        return;
    }
    if (action === "PIN") {
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "PIN_SET",
            chat_id: chatId,
            message_id: messageId,
            context: {},
        });
        await bot.sendMessage(chatId, "🔐 Send your new PIN (4+ digits).");
        return;
    }
    // Export/Delete require PIN
    if (action === "EXPORT" || action === "DELETE") {
        const isSet = await pin_service_1.PinService.isSet(username);
        if (!isSet) {
            await bot.sendMessage(chatId, "🔐 You need to set a PIN first. Use *Set/Change PIN*.", { parse_mode: "Markdown" });
            await (0, exports.renderWalletsScreen)(bot, chatId, messageId, username);
            return;
        }
        await ui_state_service_1.UiStateService.set(username, {
            screen_id: "PIN_PROMPT",
            chat_id: chatId,
            message_id: messageId,
            context: { next: action === "DELETE" ? "DELETE_SELECT" : action },
        });
        await bot.sendMessage(chatId, "🔑 Enter your PIN to continue:");
        return;
    }
    await (0, exports.renderWalletsScreen)(bot, chatId, messageId, username);
};
exports.handleWalletsCallbacks = handleWalletsCallbacks;
