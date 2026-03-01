"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommandEnum = exports.WITHDRAW_TOKEN_AMT_TEXT = exports.SET_JITO_FEE = exports.SET_GAS_FEE = exports.INPUT_SOL_ADDRESS = exports.BridgeBotID = exports.AlertBotID = exports.ALERT_GB_IMAGE = exports.ALERT_GT_IMAGE = exports.WELCOME_REFERRAL = exports.TradeBotID = exports.SET_SLIPPAGE_TEXT = exports.WITHDRAW_XTOKEN_TEXT = exports.SELL_XPRO_TEXT = exports.AUTO_BUY_TEXT = exports.PRESET_BUY_TEXT = exports.BUY_XSOL_TEXT = exports.BotMenu = void 0;
exports.BotMenu = [
    { command: 'start', description: 'Welcome' },
    { command: 'position', description: 'Positions' },
    { command: 'settings', description: 'Settings & Tools' },
];
exports.BUY_XSOL_TEXT = `🌳Buy X SOL\n\n<i>💲 Enter SOL Value in format "0.05"</i>`;
exports.PRESET_BUY_TEXT = `🌳Preset Buy SOL Button \n\n<i>💲 Enter SOL Value in format "0.0X"</i>`;
exports.AUTO_BUY_TEXT = `🌳Auto Buy SOL Button \n\n<i>💲 Enter SOL Value in format "0.0X"</i>`;
exports.SELL_XPRO_TEXT = `🌳Sell X %\n\n<i>💲 Enter X Value in format "25.5"</i>`;
exports.WITHDRAW_XTOKEN_TEXT = `🌳Withdraw X token\n\n<i>💲 Enter X Value in format "25.5"</i>`;
exports.SET_SLIPPAGE_TEXT = `🌳Slippage X %\n\n<i>💲 Enter X Value in format "2.5"</i>`;
exports.TradeBotID = process.env.GROWTRADE_BOT_ID;
exports.WELCOME_REFERRAL = 'https://imgtr.ee/images/2024/04/22/24635465dd390956e0fb39857a66bab5.png';
exports.ALERT_GT_IMAGE = 'https://imgtr.ee/images/2024/04/22/a84bf0785b7eef4a64cde8c26b28686b.png';
exports.ALERT_GB_IMAGE = 'https://imgtr.ee/images/2024/03/28/24ec15df80dad1223fcea15793278bbe.png';
exports.AlertBotID = process.env.GROWSOL_ALERT_BOT_ID;
exports.BridgeBotID = process.env.BridgeBotID;
exports.INPUT_SOL_ADDRESS = 'Please send your SOL payout address in solana network.';
exports.SET_GAS_FEE = `🌳 Custom GAS\n\n<i>💲 Enter SOL Value in format "0.001"</i>`;
exports.SET_JITO_FEE = `🌳 Custom Fee Amount\n\n<i>💲 Enter SOL Value in format "0.001"</i>`;
exports.WITHDRAW_TOKEN_AMT_TEXT = `<i>🌳 Enter your receive wallet address</i>`;
var CommandEnum;
(function (CommandEnum) {
    CommandEnum["CLOSE"] = "dismiss_message";
    CommandEnum["Dismiss"] = "dismiss_message";
    CommandEnum["REFRESH"] = "refresh";
})(CommandEnum || (exports.CommandEnum = CommandEnum = {}));
