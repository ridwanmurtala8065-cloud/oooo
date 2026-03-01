"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.waitFlagForBundleVerify = exports.setFlagForBundleVerify = void 0;
const redis_1 = __importDefault(require("./redis"));
const setFlagForBundleVerify = async (username) => {
    const key = `${username}_wait_bundle`;
    await redis_1.default.set(key, "true");
    await redis_1.default.expire(key, 30);
};
exports.setFlagForBundleVerify = setFlagForBundleVerify;
const waitFlagForBundleVerify = async (username) => {
    const key = `${username}_wait_bundle`;
    const res = await redis_1.default.get(key);
    if (!res)
        return false;
    return true;
};
exports.waitFlagForBundleVerify = waitFlagForBundleVerify;
