"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const memoryCache = new Map();
const redisClient = {
    get: async (key) => {
        const item = memoryCache.get(key);
        if (!item)
            return null;
        if (item.expiry && item.expiry < Date.now()) {
            memoryCache.delete(key);
            return null;
        }
        return item.value;
    },
    set: async (key, value) => {
        memoryCache.set(key, { value });
        return 'OK';
    },
    expire: async (key, seconds) => {
        const item = memoryCache.get(key);
        if (item) {
            item.expiry = Date.now() + (seconds * 1000);
        }
        return 1;
    },
    del: async (key) => {
        const had = memoryCache.has(key);
        memoryCache.delete(key);
        return had ? 1 : 0;
    },
    connect: async () => {
        console.log('✓ In-memory cache initialized (Redis not required)');
        return 'OK';
    },
    disconnect: async () => {
        memoryCache.clear();
        return 'OK';
    },
    // Return the actual value instead of JSON string for compatibility
    hSet: async (key, field, value) => {
        if (!memoryCache.has(key)) {
            memoryCache.set(key, { value: {} });
        }
        const item = memoryCache.get(key);
        if (item && typeof item.value === 'object') {
            item.value[field] = value;
        }
        return 1;
    },
    hGet: async (key, field) => {
        const item = memoryCache.get(key);
        if (item && typeof item.value === 'object') {
            return item.value[field] || null;
        }
        return null;
    }
};
exports.default = redisClient;
