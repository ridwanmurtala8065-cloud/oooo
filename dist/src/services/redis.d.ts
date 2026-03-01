import { GasFeeEnum, JitoFeeEnum } from "./user.trade.setting.service";
import { TokenOverviewDataType, TokenSecurityInfoDataType } from "./birdeye.api.service";
declare const redisClient: {
    get: (key: string) => Promise<any>;
    set: (key: string, value: any) => Promise<string>;
    expire: (key: string, seconds: number) => Promise<number>;
    del: (key: string) => Promise<0 | 1>;
    connect: () => Promise<string>;
    disconnect: () => Promise<string>;
    hSet: (key: string, field: string, value: any) => Promise<number>;
    hGet: (key: string, field: string) => Promise<any>;
};
export default redisClient;
export interface ITradeSlippageSetting {
    chatId?: number;
    slippage: number;
    slippagebps: number;
    wallet?: string;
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
    price: number;
}
export interface IMintOverview {
    overview: TokenOverviewDataType;
}
export interface IMintSecureInfo {
    secureinfo: TokenSecurityInfoDataType;
}
//# sourceMappingURL=redis.d.ts.map