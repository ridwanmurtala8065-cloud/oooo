"use strict";
/** @format */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Schema = mongoose_1.default.Schema;
// Trade Schema
const MsgLog = new Schema({
    username: {
        type: String,
        default: "",
        required: true,
    },
    mint: {
        type: String,
        default: "",
    },
    wallet_address: {
        type: String,
        default: "",
    },
    chat_id: {
        type: Number,
        default: 0,
        required: true,
    },
    msg_id: {
        type: Number,
        default: 0,
        required: true,
    },
    parent_msgid: {
        type: Number,
        default: 0,
    },
    sol_amount: {
        type: Number,
        default: 0,
    },
    spl_amount: {
        type: Number,
        default: 0,
    },
    extra_id: {
        type: Number,
    },
    extra_key: {
        type: String,
        default: "",
    },
    creation_time: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true, // This option adds createdAt and updatedAt fields
});
exports.default = mongoose_1.default.model("msglog", MsgLog);
