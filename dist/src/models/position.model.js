"use strict";
/** @format */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Schema = mongoose_1.default.Schema;
// Position Schema
const Position = new Schema({
    // username: {
    //   type: String,
    //   default: "",
    //   required: true
    // },
    mint: {
        type: String,
        default: "",
        required: true,
    },
    wallet_address: {
        type: String,
        default: "",
        required: true,
    },
    // chat_id: {
    //   type: Number,
    //   default: 0,
    //   required: true,
    // },
    // Total Profit in SOL
    volume: {
        type: Number,
        default: 0.0,
    },
    // Initial SOL buy amount
    sol_amount: {
        type: Number,
        default: 0.0,
    },
    received_sol_amount: {
        type: Number,
        default: 0.0,
    },
    // Total traded SPL amount
    amount: {
        type: Number,
        default: 0.0,
    },
    creation_time: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true, // This option adds createdAt and updatedAt fields
});
exports.default = mongoose_1.default.model("position", Position);
