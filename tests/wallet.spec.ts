import { handleWalletsCallbacks, renderWalletsScreen } from '../src/screens/wallet.flow';
import { WalletService } from '../src/services/wallet.service';
import { PinService } from '../src/services/pin.service';

jest.mock('../src/services/wallet.service', () => ({
  WalletService: {
    getWallets: jest.fn(async () => ({ wallets: [{ id: '1', name: 'Main', address: 'ADDR', enc_private_key: 'ENC' }], activeId: '1' })),
    createWallet: jest.fn(async () => ({ id: '2', name: 'New', address: 'ADDR2', enc_private_key: 'ENC2' })),
    ensureMigrated: jest.fn(async () => {}),
  }
}));

jest.mock('../src/services/pin.service', () => ({
  PinService: { isSet: jest.fn(async () => false) }
}));

const bot: any = {
  editMessageText: jest.fn(async () => {}),
  sendMessage: jest.fn(async () => ({ message_id: 1 })),
};

describe('wallet flow', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders wallets on open', async () => {
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 1 };
    await handleWalletsCallbacks(bot, msg, { action: 'OPEN', screen_id: 'WALLETS' });
    expect(bot.editMessageText).toHaveBeenCalled();
    expect(WalletService.getWallets).toHaveBeenCalledWith('tester');
  });

  it('creates new wallet on CREATE', async () => {
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 2 };
    await handleWalletsCallbacks(bot, msg, { action: 'CREATE', screen_id: 'WALLETS' });
    expect(WalletService.createWallet).toHaveBeenCalled();
    expect(bot.sendMessage).toHaveBeenCalledWith(1, expect.stringContaining('New wallet created'), expect.any(Object));
  });

  it('prompts for PIN when exporting and none set', async () => {
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 3 };
    await handleWalletsCallbacks(bot, msg, { action: 'EXPORT', screen_id: 'WALLETS' });
    expect(bot.sendMessage).toHaveBeenCalledWith(1, expect.stringContaining('You need to set a PIN'), expect.any(Object));
  });
});
