# SolGrade Trade Bot

## Project Overview
This is a Solana trading bot designed for high-performance trading on Raydium and Pump.fun. It supports Jito bundles and priority fees for faster and more reliable transaction execution.

## Millisecond Execution Check
- **Jito Bundles**: The bot is configured to send transactions as Jito bundles when the tip is enabled.
- **Priority Fees**: The bot correctly sets priority fees via `ComputeBudgetProgram`.
- **Latency Optimization**: I have reduced the Jito bundle status polling interval from 1000ms to 100ms to provide faster execution feedback. 
- **Execution Speed**: Transactions are sent immediately after signing and simulation. Millisecond execution is possible depending on the RPC provider's latency and the Jito block engine's performance.

## Maintenance
- **Cleanup**: Removed unused zip files and temporary integration test files.
- **Bugs**: Verified transaction signing and simulation logic. Corrected Jito URL and header formatting.

## Project Structure
- `src/controllers`: Telegram bot message and callback handlers.
- `src/models`: Mongoose schemas for data persistence.
- `src/services`: Core logic for trading, Jito, and third-party integrations.
- `src/screens`: UI components for the Telegram bot.
- `src/utils`: Helper functions and transaction utilities.
