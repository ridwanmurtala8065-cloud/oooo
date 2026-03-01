"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReferralChannelService = exports.ReferralPlatform = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../config");
var ReferralPlatform;
(function (ReferralPlatform) {
    ReferralPlatform[ReferralPlatform["TradeBot"] = 0] = "TradeBot";
    ReferralPlatform[ReferralPlatform["BridgeBot"] = 1] = "BridgeBot";
})(ReferralPlatform || (exports.ReferralPlatform = ReferralPlatform = {}));
class ReferralChannelService {
    constructor() {
        this.endpoint = config_1.GROWSOL_API_ENDPOINT;
    }
    async createReferralChannel(creator, referral_code) {
        try {
            const url = `${this.endpoint}/referral/upsert_channel`;
            const data = {
                creator,
                referral_code,
                platform: ReferralPlatform.TradeBot
            };
            const result = await axios_1.default.post(url, data);
            return result.data;
        }
        catch (e) {
            return null;
        }
    }
    async addReferralChannel(data) {
        try {
            console.log("StartDouble 2");
            const url = `${this.endpoint}/referral/add_channel`;
            const result = await axios_1.default.post(url, data);
            return result.data;
        }
        catch (e) {
            return null;
        }
    }
    async updateReferralChannel(data) {
        try {
            const url = `${this.endpoint}/referral/upsert_channel`;
            const result = await axios_1.default.post(url, data);
            return result.data;
        }
        catch (e) {
            return null;
        }
    }
    async deleteReferralChannel(data) {
        try {
            const url = `${this.endpoint}/referral/delete_channel`;
            const result = await axios_1.default.post(url, data);
            return result.data;
        }
        catch (e) {
            console.log(e);
            return null;
        }
    }
    async getAllReferralChannels() {
        try {
            const url = `${this.endpoint}/referral/get_all_channels`;
            const result = await axios_1.default.get(url);
            return result.data;
        }
        catch (e) {
            return null;
        }
    }
}
exports.ReferralChannelService = ReferralChannelService;
