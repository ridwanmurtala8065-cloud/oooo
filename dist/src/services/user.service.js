"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const index_1 = require("../models/index");
exports.UserService = {
    create: async (props) => {
        try {
            return await index_1.UserSchema.create(props);
        }
        catch (err) {
            console.log(err);
            throw new Error(err.message);
        }
    },
    findById: async (props) => {
        try {
            const { id } = props;
            const result = await index_1.UserSchema.findById(id);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.UserSchema.findOne(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findLastOne: async (props) => {
        try {
            const filter = props;
            const result = await index_1.UserSchema.findOne(filter).sort({ updatedAt: -1 });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    find: async (props) => {
        const filter = props;
        try {
            const result = await index_1.UserSchema.find(filter);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findAndSort: async (props) => {
        const filter = props;
        try {
            const result = await index_1.UserSchema.find(filter).sort({ retired: 1, nonce: 1 })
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
            const result = await index_1.UserSchema.findByIdAndUpdate(id, props);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    findAndUpdateOne: async (filter, props) => {
        try {
            const result = await index_1.UserSchema.findOneAndUpdate(filter, props);
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    updateMany: async (filter, props) => {
        try {
            const result = await index_1.UserSchema.updateMany(filter, {
                $set: props
            });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    deleteOne: async (props) => {
        try {
            const result = await index_1.UserSchema.findOneAndDelete({ props });
            return result;
        }
        catch (err) {
            throw new Error(err.message);
        }
    },
    extractUniqueCode: (text) => {
        if (!text)
            return null;
        const words = text.split(' ');
        return words.length > 1 ? words[1] : null;
    },
    extractPNLdata: (text) => {
        if (!text)
            return null;
        const words = text.split(' ');
        if (words.length > 1) {
            const part = words[1];
            if (part.endsWith('png')) {
                return part.includes('.') ? part : part.replace('png', '.png');
            }
        }
        return null;
    }
};
