import crypto from "crypto";
import { UserService } from "./user.service";

const hashPin = (pin: string, salt: string) => {
  const key = crypto.scryptSync(pin, salt, 32);
  return key.toString("hex");
};

export const PinService = {
  async isSet(username: string): Promise<boolean> {
    const u: any = await UserService.findOne({ username });
    return Boolean(u?.pin_salt && u?.pin_hash);
  },

  async setPin(username: string, pin: string) {
    if (!pin || pin.length < 4) throw new Error("PIN must be at least 4 digits");
    const salt = crypto.randomBytes(16).toString("hex");
    const h = hashPin(pin, salt);
    await UserService.findAndUpdateOne({ username, retired: false }, { $set: { pin_salt: salt, pin_hash: h } });
  },

  async verify(username: string, pin: string): Promise<boolean> {
    const u: any = await UserService.findOne({ username });
    if (!u?.pin_salt || !u?.pin_hash) return false;
    const h = hashPin(pin, u.pin_salt);
    return crypto.timingSafeEqual(Buffer.from(h, "hex"), Buffer.from(u.pin_hash, "hex"));
  },
};