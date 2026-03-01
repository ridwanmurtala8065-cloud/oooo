import { DcaOrderModel } from "../models/dca.order.model";

export const DcaService = {
  async listActive(username: string) {
    try {
      return await DcaOrderModel.find({ username, active: true }).lean();
    } catch (e) { return []; }
  },

  async createOrder(username: string, cfg: any) {
    const doc = await DcaOrderModel.create({ username, ...cfg, active: true, createdAt: Date.now() });
    return doc;
  },

  async cancelOrder(username: string, id: string) {
    return await DcaOrderModel.updateOne({ _id: id, username }, { $set: { active: false } });
  },

  // Simple worker loop placeholder — production should run this in a cron/worker process
  async workerOnce() {
    // find orders ready to run, call Jupiter quote + execute, save trade, update stats
    return;
  }
};

export default DcaService;
