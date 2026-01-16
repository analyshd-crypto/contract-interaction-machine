const { ethers } = require("hardhat");

const UNISWAP_FACTORY = "0x8909dc15e40eb4165e6106520b9cff3895860bef";
const WETH_ADDRESS = "0x4200000000000000000000000000000000000006";
const MACHINE_TOKEN = "0x6aca154a723a841b79c9edee0f3eeb3a470c3378";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Creating Uniswap V2 pair with account:", deployer.address);

  const factoryABI = [
    "function createPair(address tokenA, address tokenB) returns (address pair)",
    "function getPair(address, address) view returns (address)"
  ];

  const factory = new ethers.Contract(UNISWAP_FACTORY, factoryABI, deployer);

  // Check if pair already exists
  let pairAddress = await factory.getPair(MACHINE_TOKEN, WETH_ADDRESS);
  
  if (pairAddress === "0x0000000000000000000000000000000000000000") {
    console.log("\n📝 Creating new pair...");
    const tx = await factory.createPair(MACHINE_TOKEN, WETH_ADDRESS);
    const receipt = await tx.wait();
    console.log("✅ Pair created!");
    console.log("📋 Transaction:", receipt.hash);
    
    pairAddress = await factory.getPair(MACHINE_TOKEN, WETH_ADDRESS);
  } else {
    console.log("✅ Pair already exists!");
  }

  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🎉 SETUP COMPLETE!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`\n🪙 Token Contract: ${MACHINE_TOKEN}`);
  console.log(`💧 Liquidity Pair: ${pairAddress}`);
  console.log(`\n🔗 Token Ready for Trading:`);
  console.log(`   Uniswap: https://app.uniswap.org/swap?outputCurrency=${MACHINE_TOKEN}&chain=base`);
  console.log(`   BaseScan: https://basescan.org/token/${MACHINE_TOKEN}`);
  console.log(`\n💰 Total Supply: 500,000,000 MACHINES`);
  console.log(`⚡ Ready to Accept Liquidity Providers`);
  console.log(`📊 Claim Contract: 0x6Aca154A723A841B79c9eDeE0F3Eeb3A470C3378`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
