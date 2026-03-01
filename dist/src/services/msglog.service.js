"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MsgLogService = void 0;
const index_1 = require("../models/index");
exports.MsgLogService = {
    create: async (props) => {
        try {
            return await index_1.MsgLogSchema.create(props);
        }
        catch (err) {
            console.log(err);
            throw new Error(err.message);
        }
    },
    findById: async (props) => {
        try {
            const { id } = props;
            const result = await index_1.MsgLogSchema.findById(id);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.MsgLogSchema.findOne(filter).sort({ timeStamp: -1 });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findLastOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.MsgLogSchema.findOne(filter).sort({ updatedAt: -1 });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    find: async (props) => {
        const filter = props;
        try {
            const result = await index_1.MsgLogSchema.find(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    updateOne: async (props) => {
        const { id } = props;
        try {
            const result = await index_1.MsgLogSchema.findByIdAndUpdate(id, props);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findOneAndUpdate: async (props) => {
        const { filter, data } = props;
        try {
            const result = await index_1.MsgLogSchema.findOneAndUpdate(filter, { $set: data }, { new: true });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    upsertByUsernameMsgId: async (username, msg_id, data) => {
        try {
            const result = await index_1.MsgLogSchema.findOneAndUpdate({ username, msg_id }, { $set: { username, msg_id, ...data } }, { upsert: true, new: true });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    deleteOne: async (props) => {
        try {
            const result = await index_1.MsgLogSchema.findOneAndDelete({ props });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    }
};
