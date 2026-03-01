"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runOpenmarketCronSchedule = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const models_1 = require("../models");
const EVERY_1_MIN = "*/1 * * * *";
const runOpenmarketCronSchedule = () => {
    try {
        node_cron_1.default
            .schedule(EVERY_1_MIN, () => {
            removeOldDatas();
        })
            .start();
    }
    catch (error) {
        console.error(`Error running the Schedule Job for fetching the chat data: ${error}`);
    }
};
exports.runOpenmarketCronSchedule = runOpenmarketCronSchedule;
const removeOldDatas = async () => {
    try {
        const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000);
        try {
            const result = await models_1.OpenMarketSchema.deleteMany({
                createdAt: { $lt: threeHoursAgo },
            });
            console.log(`Deleted ${result.deletedCount} old documents.`);
        }
        catch (error) {
            console.error("Error deleting old documents:", error);
        }
    }
    catch (e) {
        console.log("🚀 ~ SOL price cron job ~ Failed", e);
    }
};
