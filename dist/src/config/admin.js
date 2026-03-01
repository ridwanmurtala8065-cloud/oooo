"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAdmin = exports.ADMIN_IDS = void 0;
exports.ADMIN_IDS = (process.env.ADMIN_IDS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => Number(s))
    .filter((n) => Number.isFinite(n));
const isAdmin = (userId) => {
    if (!userId)
        return false;
    if (exports.ADMIN_IDS.length === 0)
        return false;
    return exports.ADMIN_IDS.includes(userId);
};
exports.isAdmin = isAdmin;
