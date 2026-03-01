"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReferrerListService = void 0;
const referrer_list_model_1 = __importDefault(require("../models/referrer.list.model"));
exports.ReferrerListService = {
    create: async (props) => {
        try {
            return await referrer_list_model_1.default.create(props);
        }
        catch (err) {
            console.log(err);
            throw new Error(err.message);
        }
    },
    find: async (props) => {
        const filter = props;
        try {
            const result = await referrer_list_model_1.default.find(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findLastOne: async (props) => {
        const filter = props;
        try {
            const result = await referrer_list_model_1.default.findOne(filter).sort({ updatedAt: -1 });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
};
