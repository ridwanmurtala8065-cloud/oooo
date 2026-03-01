"use strict";
/** @format */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Schema = mongoose_1.default.Schema;
// Referral Chat Schema
const ReferralChannelSchema = new Schema({
    // chat id
    chat_id: {
        type: String,
        default: "",
        required: true,
    },
    channel_name: {
        type: String,
        default: "",
    },
    creator: {
        type: String,
        default: "",
        required: true,
    },
    referral_code: {
        type: String,
        default: "",
        required: true,
    },
}, {
    timestamps: true, // This option adds createdAt and updatedAt fields
});
exports.default = mongoose_1.default.model("referralchannel", ReferralChannelSchema);
