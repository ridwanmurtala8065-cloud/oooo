// we'll require ReferralService and messageHandler after mocks so they take effect


jest.mock('../src/services/user.service', () => ({
  UserService: {
    findOne: jest.fn(),
    find: jest.fn(),
    findAndUpdateOne: jest.fn(),
  },
}));

jest.mock('../src/models/reward.ledger', () => ({
  RewardLedgerModel: {
    find: jest.fn(),
    create: jest.fn(),
  },
}));

// reset module cache so that subsequent require picks up mocked dependencies
jest.resetModules();

const { UserService } = require('../src/services/user.service');
const { RewardLedgerModel } = require('../src/models/reward.ledger');
// require referral service after mocks have been established
const { ReferralService } = require('../src/services/referral.rewards.service');
// require message handler after mocks
const { messageHandler } = require('../src/controllers/message.handler');

describe('ReferralService', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('calculates stats correctly', async () => {
    UserService.findOne.mockResolvedValue({ referral_code: 'CODE123' });
    UserService.find.mockResolvedValue([{ username: 'u1' }, { username: 'u2' }]);
    RewardLedgerModel.find.mockImplementation((query: any) => {
      // return object with lean() for compatibility
      let arr: any[] = [];
      if (query.reward_type === 'REFERRAL') arr = [{ amount: 1 }, { amount: 2 }];
      if (query.reward_type === 'CASHBACK') arr = [{ amount: 0.5 }];
      return { lean: async () => arr };
    });

    const stats = await ReferralService.getReferralStats('bob');
    expect(stats.referredCount).toBe(2);
    expect(stats.referralEarned).toBe(3);
    expect(stats.cashbackEarned).toBe(0.5);
  });

  it('produces a referral link', async () => {
    UserService.findOne.mockResolvedValue({ referral_code: 'XYZ' });
    const link = await ReferralService.getReferralLink('alice', 'MyBot');
    expect(link).toContain('start=r_XYZ');
  });
});

describe('messageHandler referral handling', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('sets referred_by_code and increments referrer count', async () => {
    const bot: any = {};
    const msg: any = { text: '/start r_ABC', chat: { id: 1 } };

    UserService.findAndUpdateOne.mockResolvedValue({});

    // capture any console.errors thrown inside handler
    const origErr = console.error;
    const errors: any[] = [];
    console.error = (msg: any) => errors.push(msg);

    await messageHandler(bot as any, msg as any);

    console.error = origErr;
    expect(errors).toHaveLength(0);

    // Should be called twice: set referral, increment count
    expect(UserService.findAndUpdateOne).toHaveBeenCalledTimes(2);
    expect(UserService.findAndUpdateOne).toHaveBeenCalledWith({ chat_id: '1' }, { $set: { referred_by_code: 'ABC' } });
    expect(UserService.findAndUpdateOne).toHaveBeenCalledWith({ referral_code: 'ABC' }, { $inc: { referral_count: 1 } });
  });
});
