"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenMarketService = void 0;
const index_1 = require("../models/index");
exports.OpenMarketService = {
    create: async (props) => {
        try {
            return await index_1.OpenMarketSchema.create(props);
        }
        catch (err) {
            console.log(err);
            throw new Error(err.message);
        }
    },
    findById: async (props) => {
        try {
            const { id } = props;
            const result = await index_1.OpenMarketSchema.findById(id);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.OpenMarketSchema.findOne(filter).sort({ timeStamp: -1 });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findLastOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.OpenMarketSchema.findOne(filter).sort({ updatedAt: -1 });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    find: async (props) => {
        const filter = props;
        try {
            const result = await index_1.OpenMarketSchema.find(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    updateOne: async (props) => {
        const { id } = props;
        try {
            const result = await index_1.OpenMarketSchema.findByIdAndUpdate(id, props);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findOneAndUpdate: async (props) => {
        const { filter, data } = props;
        try {
            const result = await index_1.OpenMarketSchema.findOneAndUpdate(filter, { $set: data }, { new: true });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    deleteOne: async (props) => {
        try {
            const result = await index_1.OpenMarketSchema.findOneAndDelete({ props });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    }
};
