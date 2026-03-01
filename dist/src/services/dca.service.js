"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DcaService = void 0;
const dca_order_model_1 = require("../models/dca.order.model");
exports.DcaService = {
    async listActive(username) {
        try {
            return await dca_order_model_1.DcaOrderModel.find({ username, active: true }).lean();
        }
        catch (e) {
            return [];
        }
    },
    async createOrder(username, cfg) {
        const doc = await dca_order_model_1.DcaOrderModel.create({ username, ...cfg, active: true, createdAt: Date.now() });
        return doc;
    },
    async cancelOrder(username, id) {
        return await dca_order_model_1.DcaOrderModel.updateOne({ _id: id, username }, { $set: { active: false } });
    },
    // Simple worker loop placeholder — production should run this in a cron/worker process
    async workerOnce() {
        // find orders ready to run, call Jupiter quote + execute, save trade, update stats
        return;
    }
};
exports.default = exports.DcaService;
