import TelegramBot from 'node-telegram-bot-api';
import { handleSettingsCallbacks, renderSettingsScreen } from '../src/screens/settings.flow';
import { UserUiPrefService } from '../src/services/user.ui.pref.service';
import { UserTradeSettingService } from '../src/services/user.trade.setting.service';
import { UiStateService } from '../src/services/ui.state.service';
import { UserService } from '../src/services/user.service';

jest.mock('../src/services/user.service', () => {
  const actual = jest.requireActual('../src/services/user.service');
  return {
    UserService: {
      ...actual.UserService,
      findOne: jest.fn(async () => ({ username: 'tester' })),
      findAndUpdateOne: jest.fn(async () => ({})),
    },
  };
});

jest.mock('../src/services/user.ui.pref.service', () => ({
  UserUiPrefService: {
    get: jest.fn(async () => ({
      mev_protect_buys: false,
      mev_protect_sells: false,
      confirm_trades: false,
      sell_protection: false,
      show_tokens: false,
      language: 'en',
      advanced_mode: false,
      priority_mode: 'Fast',
      custom_priority_fee_sol: 0,
      mev_tip_sol: 0,
    })),
    set: jest.fn(async () => {}),
  }
}));

jest.mock('../src/services/user.trade.setting.service', () => {
  const actual = jest.requireActual('../src/services/user.trade.setting.service');
  return {
    ...actual,
    UserTradeSettingService: {
      getGas: jest.fn(async () => ({ gas: 'LOW', value: 0.001 })),
      setGas: jest.fn(async () => {}),
    },
  };
});

jest.mock('../src/services/ui.state.service', () => ({
  UiStateService: {
    set: jest.fn(async () => {}),
    get: jest.fn(async () => null),
  }
}));

const bot: any = {
  editMessageText: jest.fn(async () => {}),
  sendMessage: jest.fn(async () => ({ message_id: 1 })),
  answerCallbackQuery: jest.fn(async () => ({})),
};

describe('settings flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders settings on OPEN', async () => {
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 1 };
    await handleSettingsCallbacks(bot, msg, { action: 'OPEN', screen_id: 'SETTINGS' });
    expect(bot.editMessageText).toHaveBeenCalled();
    expect(UserUiPrefService.get).toHaveBeenCalledWith('tester');
  });

  it('toggles MEV buys', async () => {
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 2 };
    await handleSettingsCallbacks(bot, msg, { action: 'TOGGLE', key: 'mev_protect_buys', screen_id: 'SETTINGS' });
    expect(UserUiPrefService.set).toHaveBeenCalledWith('tester', { mev_protect_buys: true });
    expect(bot.editMessageText).toHaveBeenCalled();
  });

  it('toggles MEV sells and other flags', async () => {
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 9 };
    await handleSettingsCallbacks(bot, msg, { action: 'TOGGLE', key: 'mev_protect_sells', screen_id: 'SETTINGS' });
    await handleSettingsCallbacks(bot, msg, { action: 'TOGGLE', key: 'confirm_trades', screen_id: 'SETTINGS' });
    await handleSettingsCallbacks(bot, msg, { action: 'TOGGLE', key: 'sell_protection', screen_id: 'SETTINGS' });
    await handleSettingsCallbacks(bot, msg, { action: 'TOGGLE', key: 'show_tokens', screen_id: 'SETTINGS' });
    expect(UserUiPrefService.set).toHaveBeenCalledWith('tester', { mev_protect_sells: true });
    expect(UserUiPrefService.set).toHaveBeenCalledWith('tester', { confirm_trades: true });
    expect(UserUiPrefService.set).toHaveBeenCalledWith('tester', { sell_protection: true });
    expect(UserUiPrefService.set).toHaveBeenCalledWith('tester', { show_tokens: true });
  });

  it('sets priority mode', async () => {
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 3 };
    await handleSettingsCallbacks(bot, msg, { action: 'SET_MODE', mode: 'Turbo', screen_id: 'SETTINGS' });
    expect(UserUiPrefService.set).toHaveBeenCalledWith('tester', { priority_mode: 'Turbo' });
    expect(UserTradeSettingService.setGas).toHaveBeenCalled();
  });

  it('opens language picker', async () => {
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 4 };
    await handleSettingsCallbacks(bot, msg, { action: 'OPEN_LANG', screen_id: 'SETTINGS' });
    expect(bot.editMessageText).toHaveBeenCalled();
  });

  it('switches to wallet screen', async () => {
    const spy = jest.spyOn(require('../src/screens/wallet.flow'), 'renderWalletsScreen');
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 5 };
    await handleSettingsCallbacks(bot, msg, { action: 'OPEN_WALLET', screen_id: 'SETTINGS' });
    expect(spy).toHaveBeenCalledWith(bot, 1, 5, 'tester');
  });

  it('starts custom priority flow', async () => {
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 6 };
    await handleSettingsCallbacks(bot, msg, { action: 'CUSTOM_PRIORITY', screen_id: 'SETTINGS' });
    expect(UiStateService.set).toHaveBeenCalledWith('tester', expect.objectContaining({ context: { awaiting: 'custom_priority_fee' } }));
  });

  it('starts custom MEV tip flow', async () => {
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 7 };
    await handleSettingsCallbacks(bot, msg, { action: 'CUSTOM_MEV_TIP', screen_id: 'SETTINGS' });
    expect(UiStateService.set).toHaveBeenCalledWith('tester', expect.objectContaining({ context: { awaiting: 'custom_mev_tip' } }));
  });

  it('can show fee info', async () => {
    const msg: any = { chat: { id: 1, username: 'tester' }, message_id: 8 };
    await handleSettingsCallbacks(bot, msg, { action: 'FEE_INFO', screen_id: 'SETTINGS' });
    expect(bot.editMessageText).toHaveBeenCalledWith(expect.stringContaining('How Fees Work'), expect.any(Object));
  });
});
