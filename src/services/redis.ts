// Simple in-memory cache (replacing Redis)
// Redis is optional - this provides basic caching functionality
import { GasFeeEnum, JitoFeeEnum } from "./user.trade.setting.service";
import { TokenOverviewDataType, TokenSecurityInfoDataType } from "./birdeye.api.service";

const memoryCache = new Map<string, { value: any; expiry?: number }>();

const redisClient = {
  get: async (key: string) => {
    const item = memoryCache.get(key);
    if (!item) return null;
    
    if (item.expiry && item.expiry < Date.now()) {
      memoryCache.delete(key);
      return null;
    }
    
    return item.value;
  },
  
  set: async (key: string, value: any) => {
    memoryCache.set(key, { value });
    return 'OK';
  },
  
  expire: async (key: string, seconds: number) => {
    const item = memoryCache.get(key);
    if (item) {
      item.expiry = Date.now() + (seconds * 1000);
    }
    return 1;
  },
  
  del: async (key: string) => {
    const had = memoryCache.has(key);
    memoryCache.delete(key);
    return had ? 1 : 0;
  },
  
  connect: async () => {
    console.log('✓ In-memory cache initialized (Redis not required)');
    return 'OK';
  },
  
  disconnect: async () => {
    memoryCache.clear();
    return 'OK';
  },

  // Return the actual value instead of JSON string for compatibility
  hSet: async (key: string, field: string, value: any) => {
    if (!memoryCache.has(key)) {
      memoryCache.set(key, { value: {} });
    }
    const item = memoryCache.get(key);
    if (item && typeof item.value === 'object') {
      item.value[field] = value;
    }
    return 1;
  },

  hGet: async (key: string, field: string) => {
    const item = memoryCache.get(key);
    if (item && typeof item.value === 'object') {
      return item.value[field] || null;
    }
    return null;
  }
};

export default redisClient;

// [username_mint] => { chatId, slippage, slippagebps, gasSetting }
// [mint_price] => price           # every 10 seconds
// [mint_overview] => overview     # every 6 hour (MC)
// [mint_secureinfo] => secureinfo # 1day
// [wallet_tokenaccounts] => Array<mint, balance>
export interface ITradeSlippageSetting {
  chatId?: number;
  slippage: number;
  slippagebps: number;
  wallet?: string
}

export interface ITradeGasSetting {
  gas: GasFeeEnum;
  value?: number;
}

export interface ITradeJioFeeSetting {
  jitoOption: JitoFeeEnum;
  value?: number;
}

export interface IMintPrice {
  price: number
}

export interface IMintOverview {
  overview: TokenOverviewDataType;
}

export interface IMintSecureInfo {
  secureinfo: TokenSecurityInfoDataType;
}
