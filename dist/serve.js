"use strict";
require("dotenv").config();
const startTradeBot = require("./src/main").default;
const connectMongodb = require("./src/services/mongodb").default;
const mongoose = require('mongoose');
const shutdown = async (signal) => {
    try {
        console.log(`\nReceived ${signal}. Shutting down...`);
        // Close mongoose connection
        try {
            await mongoose.disconnect();
            console.log('✓ MongoDB disconnected');
        }
        catch (e) { }
        // give processes time to close gracefully
        setTimeout(() => process.exit(0), 500);
    }
    catch (e) {
        process.exit(1);
    }
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
// connect mongodb
connectMongodb()
    .then(() => {
    console.log('✓ MongoDB connected');
    console.log('✓ Bot initializing...\n');
    // start tradeBot
    startTradeBot();
})
    .catch((error) => {
    console.error("✗ MongoDB connect failed:", error.message);
    process.exit(1);
});
