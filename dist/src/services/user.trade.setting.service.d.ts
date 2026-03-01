import { ITradeGasSetting, ITradeJioFeeSetting, ITradeSlippageSetting } from "./redis";
export declare enum GasFeeEnum {
    LOW = "low",
    HIGH = "high",
    MEDIUM = "medium",
    CUSTOM = "custom",
    OFF = "off"
}
export declare enum JitoFeeEnum {
    LOW = "Light",
    MEDIUM = "Safe",
    HIGH = "Turbo",
    CUSTOM = "custom",
    OFF = "off"
}
export declare enum PriorityFeeEnum {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high",
    CUSTOM = "custom",
    OFF = "off"
}
export declare const UserTradeSettingService: {
    getSlippage: (username: string) => Promise<ITradeSlippageSetting>;
    setSlippage: (username: string, opts: ITradeSlippageSetting) => Promise<void>;
    getGasInlineKeyboard: (gasfee: GasFeeEnum) => Promise<{
        text: string;
        command: string;
    }[]>;
    getGasValue: (gasSetting: ITradeGasSetting) => number;
    setGas: (username: string, opts: ITradeGasSetting) => Promise<void>;
    getGas: (username: string) => Promise<ITradeGasSetting>;
    getNextGasFeeOption: (option: GasFeeEnum) => GasFeeEnum;
    getJitoFeeValue: (gasSetting: ITradeJioFeeSetting) => number;
    setJitoFee: (username: string, opts: ITradeJioFeeSetting) => Promise<void>;
    getJitoFee: (username: string) => Promise<ITradeJioFeeSetting>;
    getNextJitoFeeOption: (option: JitoFeeEnum) => JitoFeeEnum;
};
/** Gas Fee calculation */
/**
 * lamports_per_signature * number_of_signatures
 *
 * ❯ solana fees
 * Blockhash: 7JgLCFReSYgWNpAB9EMCVv2H4Yv1UV79cp2oQQh2UtvF
 * Lamports per signature: 5000
 * Last valid block height: 141357699
 *
 * You can get the fee's for a particular message (serialized transaction) by using the getFeeForMessage method.
 *
 * getFeeForMessage(message: Message, commitment?: Commitment): Promise<RpcResponseAndContext<number>>
 *
 * constants
 *
 * pub const DEFAULT_TARGET_LAMPORTS_PER_SIGNATURE: u64 = 10_000;
 * pub const DEFAULT_TARGET_SIGNATURES_PER_SLOT: u64 = 50 * DEFAULT_MS_PER_SLOT; // 20_000
 *
 * prioritizationFeeLamports = 1000_000
 * fee = 0.001
 *
 * prioritizationFeeLamports = 25_000_000
 * fee = 0.025
 *
 * prioritizationFeeLamports = 50_000_000
 * fee = 0.05
 */
//# sourceMappingURL=user.trade.setting.service.d.ts.map