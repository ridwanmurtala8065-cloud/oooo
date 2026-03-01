"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RaydiumTokenService = void 0;
const index_1 = require("../models/index");
exports.RaydiumTokenService = {
    create: async (props) => {
        try {
            // return await TokenSchema.create(props);
            const existing = await index_1.TokenSchema.findOne({ poolId: props.poolId });
            if (existing == null) {
                // console.log(props)
                return await index_1.TokenSchema.create(props);
            }
            else {
                return;
            }
        }
        catch (err) {
            console.log(err);
            // throw new Error(err.message);
        }
    },
    findById: async (props) => {
        try {
            const { id } = props;
            const result = await index_1.TokenSchema.findById(id);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.TokenSchema.findOne(filter).sort({ timeStamp: -1 });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findLastOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.TokenSchema.findOne(filter).sort({ creation_ts: 1 });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    find: async (props) => {
        const filter = props;
        try {
            const result = await index_1.TokenSchema.find(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    updateOne: async (props) => {
        const { id } = props;
        try {
            const result = await index_1.TokenSchema.findByIdAndUpdate(id, props);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findOneAndUpdate: async (props) => {
        const { filter, data } = props;
        try {
            const result = await index_1.TokenSchema.findOneAndUpdate(filter, { $set: data }, { new: true });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    deleteOne: async (props) => {
        try {
            const result = await index_1.TokenSchema.findOneAndDelete({ props });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    }
};
