"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReferralChannelSchema = exports.ReferralHistorySchema = exports.OpenMarketSchema = exports.TradeTypeEnum = exports.PositionSchema = exports.TokenSchema = exports.MsgLogSchema = exports.TradeSchema = exports.UserSchema = void 0;
const user_model_1 = __importDefault(require("./user.model"));
exports.UserSchema = user_model_1.default;
const trade_model_1 = __importStar(require("./trade.model"));
exports.TradeSchema = trade_model_1.default;
Object.defineProperty(exports, "TradeTypeEnum", { enumerable: true, get: function () { return trade_model_1.TradeTypeEnum; } });
const msglog_model_1 = __importDefault(require("./msglog.model"));
exports.MsgLogSchema = msglog_model_1.default;
const token_model_1 = __importDefault(require("./token.model"));
exports.TokenSchema = token_model_1.default;
const openmarket_model_1 = __importDefault(require("./openmarket.model"));
exports.OpenMarketSchema = openmarket_model_1.default;
const position_model_1 = __importDefault(require("./position.model"));
exports.PositionSchema = position_model_1.default;
const referral_channel_1 = __importDefault(require("./referral.channel"));
exports.ReferralChannelSchema = referral_channel_1.default;
const referral_history_1 = __importDefault(require("./referral.history"));
exports.ReferralHistorySchema = referral_history_1.default;
