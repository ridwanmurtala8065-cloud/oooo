"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReferralHistoryControler = void 0;
const models_1 = require("../models");
exports.ReferralHistoryControler = {
    create: async (props) => {
        try {
            return await models_1.ReferralHistorySchema.create(props);
        }
        catch (err) {
            console.log(err);
        }
    },
    findById: async (props) => {
        try {
            const { id } = props;
            const result = await models_1.ReferralHistorySchema.findById(id);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findOne: async (props) => {
        try {
            const filter = props;
            const result = await models_1.ReferralHistorySchema.findOne(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findLastOne: async (props) => {
        try {
            const filter = props;
            const result = await models_1.ReferralHistorySchema.findOne(filter).sort({
                updatedAt: -1,
            });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    find: async (props) => {
        const filter = props;
        try {
            const result = await models_1.ReferralHistorySchema.find(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    updateOne: async (props) => {
        const { id } = props;
        try {
            const result = await models_1.ReferralHistorySchema.findByIdAndUpdate(id, props);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    deleteOne: async (props) => {
        try {
            const result = await models_1.ReferralHistorySchema.findOneAndDelete({ props });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
};
