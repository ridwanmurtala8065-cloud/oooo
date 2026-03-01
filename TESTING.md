# Testing & Validation Guide

This document describes how to build, test, and validate the trading bot locally and in CI/CD pipelines.

## Prerequisites

- Node.js 18+ and npm 9+
- MongoDB for persistence (optional for local development)
- Environment variables configured (see `.env.example` if present)

## Quick Start

### Install Dependencies
```bash
npm install --legacy-peer-deps
```

### Build TypeScript
```bash
npm run build
```

### Run Unit Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Generate Coverage Report
```bash
npm run test:coverage
```

## Test Coverage

The project includes Jest unit tests for the following flows:

- **Buy Handler** (`tests/buy.spec.ts`): Validates token purchase flow with mocked services
- **Sell Handler** (`tests/sell.spec.ts`): Validates token sale flow
- (Planned) **DCA Engine**: Dollar-cost averaging automation tests
- (Planned) **Limit Orders**: Conditional order execution tests
- (Planned) **Sniper**: Auto-buy on price conditions tests

### Key Features Tested

Each handler test verifies:
1. Service mocks prevent actual network/database calls
2. Buy/sell messages are formatted and sent correctly
3. Fee calculations align with user settings
4. Control flow completes without errors

### Example Test Run

```bash
$ npm test

 PASS  tests/buy.spec.ts
  buyHandler
    ✓ executes buy flow without throwing (152 ms)

 PASS  tests/sell.spec.ts
  sellHandler
    ✓ executes sell flow without throwing (143 ms)

Test Suites: 2 passed, 2 total
Tests:       2 passed, 2 total
```

## E2E Dry-Runs

Run simulated trading flows without network calls:

```bash
npm run e2e:dryrun
```

This validates:
- Buy flow
- Sell flow
- DCA scheduling
- Limit order setup
- Sniper conditions

## Full Validation

Run the complete validation pipeline (build + tests + e2e):

```bash
npm run validate
```

## GitHub Actions CI

The project includes a GitHub Actions workflow (`.github/workflows/ci.yml`) that:

1. **Triggers on**: pushes to `main`/`develop` and PRs
2. **Runs on**: Ubuntu, Node 18.x and 20.x
3. **Steps**:
   - Install dependencies
   - Build TypeScript
   - Run Jest unit tests with coverage
   - Run e2e dry-runs
   - (For Node 20.x) Upload coverage to Codecov

### CI Status Badge

Add this badge to your README:
```markdown
[![CI](https://github.com/ridwanmurtala8065-cloud/oooo/actions/workflows/ci.yml/badge.svg)](https://github.com/ridwanmurtala8065-cloud/oooo/actions/workflows/ci.yml)
```

## Debugging Tests Locally

### Run a single test file
```bash
npx jest tests/buy.spec.ts
```

### Run tests matching a pattern
```bash
npx jest --testNamePattern="buy"
```

### Debug with Node inspector
```bash
node --inspect-brk ./node_modules/.bin/jest --runInBand
```

Then open `chrome://inspect` in Chrome DevTools.

### View test coverage
```bash
npm run test:coverage
open coverage/lcov-report/index.html
```

## Troubleshooting

### Jest not found
```bash
npm install --legacy-peer-deps
npx jest --version
```

### TypeScript errors after changes
```bash
npm run build
# or
npx tsc --noEmit
```

### Mocked service calls still hitting network
Ensure all service imports in test files use `jest.mock()` before the import. Check the pattern in `tests/buy.spec.ts`.

## Adding New Tests

1. Create a new test file in `tests/` folder (e.g., `tests/dca.spec.ts`)
2. Import the handler and define mocks for all dependencies
3. Write test cases using Jest syntax
4. Run `npm test` to verify

Example:
```typescript
import { dcaHandler } from '../src/services/dca.engine';

jest.mock('../src/services/user.service');
// ... other mocks ...

describe('dcaHandler', () => {
  it('schedules DCA order without throwing', async () => {
    const msg: any = { chat: { id: 123, username: 'user' }, message_id: 1 };
    await expect(dcaHandler(bot, msg, { amount: 1, interval: '1h' })).resolves.not.toThrow();
  });
});
```

## Performance Testing

Run tests with coverage metrics:
```bash
npm run test:coverage -- tests/buy.spec.ts
cat coverage/coverage-summary.json
```

## Continuous Improvement

- [ ] Add snapshot testing for UI messages
- [ ] Add mutation testing for handler logic
- [ ] Add performance benchmarks for swap flows
- [ ] Expand test coverage for error paths (insufficient balance, failed swaps, etc.)
- [ ] Add integration tests with testnet

---

For questions or issues, check the main [README.md](../README.md) or open a GitHub issue.
