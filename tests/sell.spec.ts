import { sellHandler } from '../src/screens/trade.screen';

// Suppress console.error for GetBundleStatus during tests
const originalError = console.error;
beforeAll(() => {
  console.error = jest.fn((msg: string) => {
    if (!msg.includes('GetBundleStatus')) {
      originalError(msg);
    }
  });
});

afterAll(() => {
  console.error = originalError;
});

const bot: any = {
  sendMessage: jest.fn(async (chatId: number, text: string) => ({ message_id: 222 })),
  editMessageText: jest.fn(async () => ({})),
  deleteMessage: jest.fn(async () => ({})),
};

jest.mock('../src/services/user.service', () => ({
  UserService: {
    findOne: jest.fn(async () => ({ username: 'tester', wallet_address: 'FAKEWALLET', burn_fee: true })),
  }
}));

jest.mock('../src/services/msglog.service', () => ({
  MsgLogService: {
    findOne: jest.fn(async () => ({ username: 'tester', msg_id: 2, mint: 'FAKE_MINT', sol_amount: 5, spl_amount: 100 })),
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
    swapToken: jest.fn(async () => ({ signature: 'FAKESIG', total_fee_in_sol: 0.0001, quote: { inAmount: '5000', outAmount: '1000' }, bundleId: 'B1' })),
  }
}));

jest.mock('../src/services/wallet.service', () => ({
  WalletService: {
    getActivePrivateKey: jest.fn(async () => 'FAKE_PRIV'),
    getActiveWallet: jest.fn(async () => ({ address: 'FAKEWALLET' })),
  }
}));

jest.mock('../src/services/token.metadata', () => ({
  TokenService: {
    getMintInfo: jest.fn(async () => ({ overview: { name: 'FakeToken', symbol: 'FAKE', decimals: 9, price: 0.01 }, secureinfo: {} })),
    getSPLBalance: jest.fn(async () => 100),
    getSOLPrice: jest.fn(async () => 150),
  }
}));

jest.mock('../src/services/pnl.service', () => ({
  PNLService: jest.fn().mockImplementation(() => ({
    initialize: jest.fn(async () => {}),
    getPNLInfo: jest.fn(async () => ({ pnl_data: 'test' })),
    getPNLText: jest.fn(async () => 'PNL: +5.00% [+0.1234 SOL]'),
    getBoughtAmount: jest.fn(async () => 100),
    getPNLCard: jest.fn(async () => ({ pnlUrl: 'https://example.com/pnl.png' })),
    afterSell: jest.fn(async () => {}),
  }))
}));

jest.mock('../src/services/redis.service', () => ({ setFlagForBundleVerify: async () => {} }));

describe('sellHandler', () => {
  it('executes sell flow without throwing', async () => {
    const msg: any = { chat: { id: 456, username: 'tester' }, message_id: 2 };
    await expect(sellHandler(bot as any, msg, 50, undefined)).resolves.not.toThrow();
  }, 10000);
});
