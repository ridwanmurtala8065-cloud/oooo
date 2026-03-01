"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReferralChannelController = void 0;
const models_1 = require("../models");
exports.ReferralChannelController = {
    create: async (creator, channel_name, chat_id, referral_code) => {
        try {
            const data = {
                channel_name,
                creator,
                chat_id: chat_id,
                referral_code,
            };
            const filter = {
                chat_id,
            };
            // Define options for findOneAndUpdate
            const options = {
                upsert: true, // Create a new document if no document matches the filter
                new: true, // Return the modified document rather than the original
                setDefaultsOnInsert: true, // Apply the default values specified in the model schema
            };
            await models_1.ReferralChannelSchema.findOneAndUpdate(filter, data, options);
        }
        catch (err) {
            console.log(err);
        }
    },
    findById: async (props) => {
        try {
            const { id } = props;
            const result = await models_1.ReferralChannelSchema.findById(id);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findOne: async (props) => {
        try {
            const filter = props;
            const result = await models_1.ReferralChannelSchema.findOne(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findLastOne: async (props) => {
        try {
            const filter = props;
            const result = await models_1.ReferralChannelSchema.findOne(filter).sort({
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
            const result = await models_1.ReferralChannelSchema.find(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    updateOne: async (props) => {
        const { id } = props;
        try {
            const result = await models_1.ReferralChannelSchema.findByIdAndUpdate(id, props);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    deleteOne: async (props) => {
        try {
            const result = await models_1.ReferralChannelSchema.findOneAndDelete({ props });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
};
