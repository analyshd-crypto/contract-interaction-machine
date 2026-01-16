const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deployment Summary for account:", deployer.address);

  const MACHINE_TOKEN = "0x6aca154a723a841b79c9edee0f3eeb3a470c3378";

  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("✅ DEPLOYMENT COMPLETE - MACHINE TOKEN READY");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`\n🪙 TOKEN CONTRACT`);
  console.log(`   Address: ${MACHINE_TOKEN}`);
  console.log(`   Name: Machine`);
  console.log(`   Symbol: MACHINES`);
  console.log(`   Total Supply: 500,000,000 MACHINES`);
  console.log(`   Network: Base Mainnet (Chain ID 8453)`);

  console.log(`\n💰 CLAIM DETAILS`);
  console.log(`   Claim Amount: 6,500,000 MACHINES per user`);
  console.log(`   Claim Fee: 0.0065 ETH`);
  console.log(`   Immediate Unlock: 40% (2,600,000)`);
  console.log(`   Vesting Schedule:`);
  console.log(`      - 30 Days: 40% (2,600,000)`);
  console.log(`      - 60 Days: 20% (1,300,000)`);

  console.log(`\n🔗 USEFUL LINKS`);
  console.log(`   BaseScan: https://basescan.org/token/${MACHINE_TOKEN}`);
  console.log(`   Uniswap Trading: https://app.uniswap.org/swap?outputCurrency=${MACHINE_TOKEN}&chain=base`);
  console.log(`   1inch Trading: https://app.1inch.io/#/8453/swap/ETH/${MACHINE_TOKEN.substring(2)}`);

  console.log(`\n⚙️  NEXT STEPS`);
  console.log(`   1. Add liquidity on Uniswap V2 or Uniswap V3`);
  console.log(`      - Visit: https://app.uniswap.org/add/ETH/${MACHINE_TOKEN}?chain=base`);
  console.log(`   2. Deploy frontend to production`);
  console.log(`   3. Update environment variables with new contract address`);
  console.log(`   4. Test claims on testnet first (if available)`);
  console.log(`   5. Verify contract on BaseScan for transparency`);

  console.log(`\n📋 CONTRACT INITIALIZED`);
  console.log(`   Treasury Address: 0x4e42bd090a58d8CC7a99C540b04492B31777096A`);
  console.log(`   Proxy Pattern: UUPS (OpenZeppelin)`);
  console.log(`   Status: Ready for trading and claims`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
