import { buyHandler } from "../src/screens/trade.screen";
const UserService = require("/workspaces/oooo/src/services/user.service").UserService;
const MsgLogService = require("/workspaces/oooo/src/services/msglog.service").MsgLogService;
const UserTradeSettingService = require("/workspaces/oooo/src/services/user.trade.setting.service").UserTradeSettingService;
const RaydiumTokenService = require("/workspaces/oooo/src/services/raydium.token.service").RaydiumTokenService;
const jupiterService = require("/workspaces/oooo/src/services/jupiter.service").jupiterService;
const pumpFunSwap = require("/workspaces/oooo/src/pump/swap").pumpFunSwap;
const WalletService = require("/workspaces/oooo/src/services/wallet.service").WalletService;
const JitoBundleService = require("/workspaces/oooo/src/services/jito.bundle").JitoBundleService;
const PNLService = require("/workspaces/oooo/src/services/pnl.service").PNLService;
const redisService = require("/workspaces/oooo/src/services/redis.service");

// Minimal fake bot implementation
const bot: any = {
  sendMessage: async (chatId: number, text: string, opts?: any) => {
    console.log("bot.sendMessage ->", text.slice(0, 120));
    return { message_id: 999 };
  },
  editMessageText: async (text: string, opts?: any) => {
    console.log("bot.editMessageText ->", text.slice(0, 120));
    return {};
  },
  deleteMessage: async () => {},
};

// Monkey-patch services
(UserService as any).findOne = async (q: any) => ({ username: "tester", wallet_address: "FAKEWALLET", burn_fee: true });
(MsgLogService as any).findOne = async (q: any) => ({ username: "tester", msg_id: q.msg_id, mint: "FAKE_MINT", sol_amount: 5, spl_amount: 0 });
(function stubModels(){
  try {
    const models = require('/workspaces/oooo/src/models/index');
    if (models && models.UserSchema) {
      models.UserSchema.findOne = async (filter: any) => ({ username: 'tester', wallet_address: 'FAKEWALLET', burn_fee: true });
    }
    if (models && models.MsgLogSchema) {
      models.MsgLogSchema.findOne = async (filter: any) => ({ username: 'tester', msg_id: filter.msg_id || 1, mint: 'FAKE_MINT', sol_amount: 5, spl_amount: 0 });
    }
  } catch (e) {
    // ignore
  }
})();
(UserTradeSettingService as any).getGas = async (username: string) => ({ gas: "LOW", value: 0.0001 });
(UserTradeSettingService as any).getGasValue = (g: any) => 0.0001;
(UserTradeSettingService as any).getSlippage = async (u: string) => ({ slippage: 10 });
(RaydiumTokenService as any).findLastOne = async (q: any) => null;
(jupiterService as any).checkTradableOnJupiter = async (mint: string) => true;

// Mock jupiter swap to return a successful quote
(jupiterService as any).swapToken = async (...args: any) => {
  return {
    signature: "FAKESIG",
    total_fee_in_sol: 0.0001,
    quote: { inAmount: "1000000000", outAmount: "5000000000" },
    bundleId: "BUNDLE123",
  };
};

(WalletService as any).getActivePrivateKey = async (username: string) => "FAKE_PRIVATE_KEY";
(JitoBundleService as any).prototype.getBundleStatus = async function (id: string) { return true; };
(PNLService as any).prototype.afterBuy = async function (inAmt: number, outAmt: number) { console.log("PNL.afterBuy called", inAmt, outAmt); };
redisService.setFlagForBundleVerify = async (addr: string) => { console.log("setFlagForBundleVerify", addr); };

(async () => {
  try {
    // Construct a fake callback message similar to Telegram
    const msg: any = { chat: { id: 12345, username: "tester" }, message_id: 1 };
    // Call buyHandler with amount 1 SOL
    await buyHandler(bot as any, msg, 1, undefined);
    console.log("Test completed");
  } catch (e) {
    console.error(e);
  }
})();
