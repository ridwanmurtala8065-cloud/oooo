"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserTradeSettingService = exports.PriorityFeeEnum = exports.JitoFeeEnum = exports.GasFeeEnum = void 0;
const redis_1 = __importDefault(require("./redis"));
var GasFeeEnum;
(function (GasFeeEnum) {
    GasFeeEnum["LOW"] = "low";
    GasFeeEnum["HIGH"] = "high";
    GasFeeEnum["MEDIUM"] = "medium";
    GasFeeEnum["CUSTOM"] = "custom";
    GasFeeEnum["OFF"] = "off";
})(GasFeeEnum || (exports.GasFeeEnum = GasFeeEnum = {}));
// - Turbo 0.0075
// - Safe 0.0045
// - Light 0.0015
var JitoFeeEnum;
(function (JitoFeeEnum) {
    JitoFeeEnum["LOW"] = "Light";
    JitoFeeEnum["MEDIUM"] = "Safe";
    JitoFeeEnum["HIGH"] = "Turbo";
    JitoFeeEnum["CUSTOM"] = "custom";
    JitoFeeEnum["OFF"] = "off";
})(JitoFeeEnum || (exports.JitoFeeEnum = JitoFeeEnum = {}));
var PriorityFeeEnum;
(function (PriorityFeeEnum) {
    PriorityFeeEnum["LOW"] = "low";
    PriorityFeeEnum["MEDIUM"] = "medium";
    PriorityFeeEnum["HIGH"] = "high";
    PriorityFeeEnum["CUSTOM"] = "custom";
    PriorityFeeEnum["OFF"] = "off";
})(PriorityFeeEnum || (exports.PriorityFeeEnum = PriorityFeeEnum = {}));
exports.UserTradeSettingService = {
    // , mint: string
    getSlippage: async (username) => {
        // const key = `${username}_${mint}`;
        const key = `${username}_slippage`;
        const data = await redis_1.default.get(key);
        if (data)
            return JSON.parse(data);
        return {
            slippage: 20,
            slippagebps: 2000,
        };
    },
    // , mint: string
    setSlippage: async (username, opts) => {
        // const key = `${username}_${mint}`;
        const key = `${username}_slippage`;
        await redis_1.default.set(key, JSON.stringify(opts));
    },
    getGasInlineKeyboard: async (gasfee) => {
        const keyboards = [
            { text: `${(gasfee === GasFeeEnum.LOW ? "🟢" : "🔴")} Low Gas`, command: 'low_gas' },
            { text: `${(gasfee === GasFeeEnum.MEDIUM ? "🟢" : "🔴")} Medium Gas`, command: 'medium_gas' },
            { text: `${(gasfee === GasFeeEnum.HIGH ? "🟢" : "🔴")} High Gas`, command: 'high_gas' },
        ];
        return keyboards;
    },
    getGasValue: (gasSetting) => {
        const { gas, value } = gasSetting;
        if (gas === GasFeeEnum.OFF)
            return 0;
        if (gas === GasFeeEnum.CUSTOM)
            return value ?? 0.005;
        if (gas === GasFeeEnum.LOW) {
            return 0.005; // SOL
        }
        else if (gas === GasFeeEnum.MEDIUM) {
            return 0.02; // SOL
        }
        else if (gas === GasFeeEnum.HIGH) {
            return 0.05; // SOL
        }
        return 0.005; // SOL
    },
    setGas: async (username, opts) => {
        const key = `${username}_gasfee`;
        await redis_1.default.set(key, JSON.stringify(opts));
    },
    getGas: async (username) => {
        const key = `${username}_gasfee`;
        const data = await redis_1.default.get(key);
        if (data)
            return JSON.parse(data);
        return {
            gas: GasFeeEnum.LOW,
            value: 0.005
        };
    },
    getNextGasFeeOption: (option) => {
        switch (option) {
            case GasFeeEnum.OFF:
                return GasFeeEnum.LOW;
            case GasFeeEnum.LOW:
                return GasFeeEnum.MEDIUM;
            case GasFeeEnum.MEDIUM:
                return GasFeeEnum.HIGH;
            case GasFeeEnum.HIGH:
                return GasFeeEnum.CUSTOM;
            case GasFeeEnum.CUSTOM:
                return GasFeeEnum.OFF;
            default:
                return GasFeeEnum.LOW;
        }
    },
    getJitoFeeValue: (gasSetting) => {
        const { jitoOption, value } = gasSetting;
        if (jitoOption === JitoFeeEnum.OFF)
            return 0;
        if (jitoOption === JitoFeeEnum.LOW) {
            return 0.0015; // SOL
        }
        else if (jitoOption === JitoFeeEnum.MEDIUM) {
            return 0.0045; // SOL
        }
        else if (jitoOption === JitoFeeEnum.HIGH) {
            return 0.0075; // SOL
        }
        else {
            return value ?? 0.0045; // SOL
        }
    },
    setJitoFee: async (username, opts) => {
        const key = `${username}_jitofee`;
        await redis_1.default.set(key, JSON.stringify(opts));
    },
    getJitoFee: async (username) => {
        const key = `${username}_jitofee`;
        const data = await redis_1.default.get(key);
        if (data)
            return JSON.parse(data);
        return {
            jitoOption: JitoFeeEnum.MEDIUM,
            value: 0.0045
        };
    },
    getNextJitoFeeOption: (option) => {
        switch (option) {
            case JitoFeeEnum.OFF:
                return JitoFeeEnum.LOW;
            case JitoFeeEnum.LOW:
                return JitoFeeEnum.MEDIUM;
            case JitoFeeEnum.MEDIUM:
                return JitoFeeEnum.HIGH;
            case JitoFeeEnum.HIGH:
                return JitoFeeEnum.CUSTOM;
            case JitoFeeEnum.CUSTOM:
                return JitoFeeEnum.OFF;
            default:
                return JitoFeeEnum.LOW;
        }
    }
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
