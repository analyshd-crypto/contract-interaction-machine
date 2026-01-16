const { ethers } = require("hardhat");

// Uniswap V2 on Base
const UNISWAP_FACTORY = "0x8909Dc15e40EB4165E6106520b9cFF3895860Bef";
const UNISWAP_ROUTER = "0x4752ba5dbc23f44965137a7db1b0a5a5dcc15f56";
const WETH_ADDRESS = "0x4200000000000000000000000000000000000006";
const MACHINE_TOKEN = "0x6Aca154A723A841B79c9eDeE0F3Eeb3A470C3378";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Setting up DEX liquidity with account:", deployer.address);

  // Amounts for liquidity (minimal for pool creation)
  const tokenAmount = ethers.parseUnits("1000000", 18); // 1M MACHINES
  const ethAmount = ethers.parseUnits("0.5", 18); // 0.5 ETH (~$1,200)

  // Get contract instances
  const machineToken = await ethers.getContractAt(
    "ERC20Upgradeable",
    MACHINE_TOKEN,
    deployer
  );

  const weth = await ethers.getContractAt("ERC20Upgradeable", WETH_ADDRESS, deployer);

  // Wrap ETH to WETH
  console.log("\n1️⃣ Wrapping 0.5 ETH to WETH...");
  const wethABI = ["function deposit() payable"];
  const wethContract = new ethers.Contract(WETH_ADDRESS, wethABI, deployer);
  
  let tx = await wethContract.deposit({ value: ethAmount });
  await tx.wait();
  console.log("✅ ETH wrapped to WETH");

  // Approve tokens to router
  console.log("\n2️⃣ Approving tokens to Uniswap Router...");
  tx = await machineToken.approve(UNISWAP_ROUTER, tokenAmount);
  await tx.wait();
  console.log("✅ MACHINE approved");

  tx = await weth.approve(UNISWAP_ROUTER, ethAmount);
  await tx.wait();
  console.log("✅ WETH approved");

  // Add liquidity via Uniswap V2 Router
  console.log("\n3️⃣ Adding liquidity to Uniswap V2...");
  
  const routerABI = [
    "function addLiquidity(address tokenA, address tokenB, uint256 amountADesired, uint256 amountBDesired, uint256 amountAMin, uint256 amountBMin, address to, uint256 deadline) returns (uint256 amountA, uint256 amountB, uint256 liquidity)"
  ];
  
  const router = new ethers.Contract(UNISWAP_ROUTER, routerABI, deployer);
  
  const deadline = Math.floor(Date.now() / 1000) + 60 * 20; // 20 minutes
  
  tx = await router.addLiquidity(
    MACHINE_TOKEN,
    WETH_ADDRESS,
    tokenAmount,
    ethAmount,
    0, // amountAMin (no slippage protection for initial setup)
    0, // amountBMin
    deployer.address,
    deadline
  );
  
  const receipt = await tx.wait();
  console.log("✅ Liquidity added!");
  console.log("📝 Transaction:", receipt?.hash);

  // Get pair address for reference
  const factoryABI = ["function getPair(address, address) view returns (address)"];
  const factory = new ethers.Contract(UNISWAP_FACTORY, factoryABI, deployer);
  
  const pairAddress = await factory.getPair(MACHINE_TOKEN, WETH_ADDRESS);
  
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("✅ DEX SETUP COMPLETE!");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`\n🪙 Token Contract: ${MACHINE_TOKEN}`);
  console.log(`💧 Liquidity Pair: ${pairAddress}`);
  console.log(`\n📊 Liquidity Provided:`);
  console.log(`   - 1,000,000 MACHINES`);
  console.log(`   - 0.5 WETH (≈ $1,200 USD)`);
  console.log(`\n🔗 Trade on Base Uniswap:`);
  console.log(`   https://app.uniswap.org/swap?outputCurrency=${MACHINE_TOKEN}&chain=base`);
  console.log(`\n💰 Total Supply: 500,000,000 MACHINES`);
  console.log(`📈 Initial Price: 1 MACHINES ≈ $0.0012 USD`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
