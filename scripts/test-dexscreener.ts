import { TokenService } from "../src/services/token.metadata";

async function testDexScreenerFallback() {
  console.log("🧪 Testing DexScreener Fallback...\n");

  // Test with a well-known token: Solana (SOL)
  const solMint = "So11111111111111111111111111111111111111112";

  console.log("1️⃣  Testing with SOL mint...");
  try {
    const solOverview = await TokenService.getTokenOverview(solMint);
    if (solOverview) {
      console.log("✅ SOL fetched successfully!");
      console.log(`   Symbol: ${solOverview.symbol}`);
      console.log(`   Price: $${solOverview.price}`);
      console.log(`   Liquidity: $${solOverview.liquidity}`);
    } else {
      console.log("❌ SOL overview is null");
    }
  } catch (e) {
    console.log("❌ Error fetching SOL:", (e as any).message);
  }

  // Test with a newer token that might not be in BirdEye
  const testMint = "EPjFWaLb3odccccLong2Gf7TogCvQs4r5Jt3X2tYXkV"; // USDC (common token)

  console.log("\n2️⃣  Testing with USDC mint...");
  try {
    const usdcOverview = await TokenService.getTokenOverview(testMint);
    if (usdcOverview) {
      console.log("✅ USDC fetched successfully!");
      console.log(`   Symbol: ${usdcOverview.symbol}`);
      console.log(`   Price: $${usdcOverview.price}`);
      console.log(`   Liquidity: $${usdcOverview.liquidity}`);
    } else {
      console.log("❌ USDC overview is null");
    }
  } catch (e) {
    console.log("❌ Error fetching USDC:", (e as any).message);
  }

  console.log("\n✨ Test completed!");
  process.exit(0);
}

testDexScreenerFallback().catch((e) => {
  console.error("Test failed:", e);
  process.exit(1);
});
