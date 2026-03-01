"use strict";
/** @format */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Schema = mongoose_1.default.Schema;
// Referral Chat Schema
const ReferrerListSchema = new Schema({
    // chat id
    chatId: {
        type: String,
        default: "",
        required: true,
    },
    messageId: {
        type: String,
        default: "",
        required: true,
    },
    referrer: {
        type: String,
        default: "",
        required: true,
    },
    channelName: {
        type: String,
        default: "",
        required: true,
    },
}, {
    timestamps: true, // This option adds createdAt and updatedAt fields
});
exports.default = mongoose_1.default.model("referrerList", ReferrerListSchema);
