import { buyHandler } from '../src/screens/trade.screen';

// Mock Telegram bot minimal API
const bot: any = {
  sendMessage: jest.fn(async (chatId: number, text: string) => ({ message_id: 111 })),
  editMessageText: jest.fn(async () => ({})),
  deleteMessage: jest.fn(async () => ({})),
};

// Mock dependent services
jest.mock('../src/services/user.service', () => ({
  UserService: {
    findOne: jest.fn(async () => ({ username: 'tester', wallet_address: 'FAKEWALLET', burn_fee: true })),
  }
}));

jest.mock('../src/services/msglog.service', () => ({
  MsgLogService: {
    findOne: jest.fn(async () => ({ username: 'tester', msg_id: 1, mint: 'FAKE_MINT', sol_amount: 5 })),
    upsertByUsernameMsgId: jest.fn(async () => ({})),
  }
}));

jest.mock('../src/services/user.trade.setting.service', () => ({
  UserTradeSettingService: {
    getGas: jest.fn(async () => ({ gas: 'LOW', value: 0.0001 })),
    getGasValue: jest.fn(() => 0.0001),
    getSlippage: jest.fn(async () => ({ slippage: 10 })),
  }
}));

jest.mock('../src/services/raydium.token.service', () => ({
  RaydiumTokenService: {
    findLastOne: jest.fn(async () => null),
  }
}));

jest.mock('../src/services/jupiter.service', () => ({
  jupiterService: {
    checkTradableOnJupiter: jest.fn(async () => true),
    swapToken: jest.fn(async () => ({ signature: 'FAKESIG', total_fee_in_sol: 0.0001, quote: { inAmount: '1000', outAmount: '5000' }, bundleId: 'B1' })),
  }
}));

jest.mock('../src/services/wallet.service', () => ({
  WalletService: {
    getActivePrivateKey: jest.fn(async () => 'FAKE_PRIV'),
    getActiveWallet: jest.fn(async () => ({ address: 'FAKEWALLET' })),
  }
}));

jest.mock('../src/services/jito.bundle', () => ({
  JitoBundleService: jest.fn().mockImplementation(() => ({ getBundleStatus: async () => true }))
}));

jest.mock('../src/services/pnl.service', () => ({
  PNLService: jest.fn().mockImplementation(() => ({ 
    initialize: jest.fn(async () => {}),
    getPNLInfo: jest.fn(async () => ({ pnl_data: 'test' })),
    getPNLText: jest.fn(async () => 'PNL: +0.00% [+0.0000 SOL]'),
    getBoughtAmount: jest.fn(async () => 100),
    getPNLCard: jest.fn(async () => ({ pnlUrl: 'https://example.com/pnl.png' })),
    afterBuy: jest.fn(async () => {}),
  }))
}));

jest.mock('../src/services/redis.service', () => ({ setFlagForBundleVerify: async () => {} }));

describe('buyHandler', () => {
  it('executes buy flow without throwing', async () => {
    const msg: any = { chat: { id: 123, username: 'tester' }, message_id: 1 };
    await expect(buyHandler(bot as any, msg, 1, undefined)).resolves.not.toThrow();
  }, 10000);
});
