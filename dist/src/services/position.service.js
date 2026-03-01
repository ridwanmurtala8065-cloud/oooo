"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PositionService = void 0;
const index_1 = require("../models/index");
exports.PositionService = {
    create: async (props) => {
        try {
            return await index_1.PositionSchema.create(props);
        }
        catch (err) {
            console.log(err);
            throw new Error(err.message);
        }
    },
    findById: async (props) => {
        try {
            const { id } = props;
            const result = await index_1.PositionSchema.findById(id);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.PositionSchema.findOne({ ...filter });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findLastOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.PositionSchema.findOne(filter).sort({ updatedAt: -1 });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    find: async (props) => {
        const filter = props;
        try {
            const result = await index_1.PositionSchema.find(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findAndSort: async (props) => {
        const filter = props;
        try {
            const result = await index_1.PositionSchema.find(filter).sort({ retired: 1, nonce: 1 })
                .exec();
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    updateOne: async (props) => {
        const { id } = props;
        try {
            const result = await index_1.PositionSchema.findByIdAndUpdate(id, props);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findAndUpdateOne: async (filter, props) => {
        try {
            const result = await index_1.PositionSchema.findOneAndUpdate(filter, props);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    deleteOne: async (props) => {
        try {
            const result = await index_1.PositionSchema.findOneAndDelete({ props });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    updateBuyPosition: async function (params) {
        const { wallet_address, mint, chat_id, username, volume, amount } = params;
        let position = await index_1.PositionSchema.findOne({ wallet_address, mint });
        if (!position) {
            // Create new position entry if it doesn't exist
            position = new index_1.PositionSchema({ wallet_address, mint, chat_id, username, volume, sol_amount: amount });
        }
        else {
            // Update volume if position already exists
            position.volume += volume;
            position.sol_amount += amount;
        }
        await position.save();
    },
    updateSellPosition: async function (params) {
        const { wallet_address, mint, chat_id, username, percent } = params;
        const position = await this.findOne({ wallet_address, mint, chat_id, username });
        if (!position) {
            // No data found, return null
            return null;
        }
        if (percent >= 100) {
            position.sol_amount = 0;
            position.volume = 0;
        }
        else {
            const rA = position.sol_amount * (100 - percent) / 100;
            const rV = position.volume * (100 - percent) / 100;
            position.sol_amount = rA;
            position.volume = rV;
        }
        await position.save();
        return position;
    }
};
