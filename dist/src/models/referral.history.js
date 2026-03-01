"use strict";
/** @format */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Schema = mongoose_1.default.Schema;
// Referral Chat Schema
const ReferralHistorySchema = new Schema({
    username: {
        type: String,
        default: "",
    },
    uniquecode: {
        type: String,
        default: "",
    },
    referrer_address: {
        type: String,
        default: "",
    },
    amount: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true, // This option adds createdAt and updatedAt fields
});
exports.default = mongoose_1.default.model("referralhistory", ReferralHistorySchema);
