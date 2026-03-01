"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PinService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const user_service_1 = require("./user.service");
const hashPin = (pin, salt) => {
    const key = crypto_1.default.scryptSync(pin, salt, 32);
    return key.toString("hex");
};
exports.PinService = {
    async isSet(username) {
        const u = await user_service_1.UserService.findOne({ username });
        return Boolean(u?.pin_salt && u?.pin_hash);
    },
    async setPin(username, pin) {
        if (!pin || pin.length < 4)
            throw new Error("PIN must be at least 4 digits");
        const salt = crypto_1.default.randomBytes(16).toString("hex");
        const h = hashPin(pin, salt);
        await user_service_1.UserService.findAndUpdateOne({ username, retired: false }, { $set: { pin_salt: salt, pin_hash: h } });
    },
    async verify(username, pin) {
        const u = await user_service_1.UserService.findOne({ username });
        if (!u?.pin_salt || !u?.pin_hash)
            return false;
        const h = hashPin(pin, u.pin_salt);
        return crypto_1.default.timingSafeEqual(Buffer.from(h, "hex"), Buffer.from(u.pin_hash, "hex"));
    },
};
