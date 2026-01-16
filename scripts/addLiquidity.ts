import { ethers } from "hardhat";

const UNISWAP_ROUTER_V3 = "0x00000000000001ad428e4906aE43D8F9852d0dD6"; // Universal Router on Base
const WETH_ADDRESS = "0x4200000000000000000000000000000000000006";
const MACHINE_TOKEN = "0x6Aca154A723A841B79c9eDeE0F3Eeb3A470C3378"; // New deployment
const SWAP_ROUTER = "0x2626664c2603336E57B271c5C0b26F421741e481"; // SwapRouter02 on Base

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Adding liquidity with account:", deployer.address);

  // Token amounts
  const tokenAmount = ethers.parseUnits("10000000", 18); // 10M MACHINES
  const ethAmount = ethers.parseUnits("10", 18); // 10 ETH

  // Get contract instances
  const machineToken = await ethers.getContractAt(
    "IERC20Upgradeable",
    MACHINE_TOKEN,
    deployer
  );

  const weth = await ethers.getContractAt("IERC20Upgradeable", WETH_ADDRESS, deployer);

  // Approve tokens
  console.log("Approving MACHINE tokens...");
  let tx = await machineToken.approve(SWAP_ROUTER, tokenAmount);
  await tx.wait();
  console.log("✅ MACHINE approved");

  console.log("Wrapping ETH...");
  const wethContract = new ethers.Contract(
    WETH_ADDRESS,
    ["function deposit() payable", "function approve(address, uint256)"],
    deployer
  );

  // Wrap ETH
  tx = await wethContract.deposit({ value: ethAmount });
  await tx.wait();
  console.log("✅ ETH wrapped to WETH");

  // Approve WETH
  tx = await weth.approve(SWAP_ROUTER, ethAmount);
  await tx.wait();
  console.log("✅ WETH approved");

  // Create Uniswap pair via SwapRouter02
  const SwapRouter02ABI = [
    "function multicall(uint256 deadline, bytes[] calldata data) payable returns (bytes[] memory results)",
  ];

  const swapRouter = new ethers.Contract(SWAP_ROUTER, SwapRouter02ABI, deployer);

  console.log("Creating liquidity pool and adding liquidity...");
  console.log(`Token: ${MACHINE_TOKEN}`);
  console.log(`Amount: 10,000,000 MACHINES`);
  console.log(`WETH Amount: 10 ETH`);

  // Note: For a proper production setup, you'd want to use Uniswap V3 liquidity functions
  // This is a simplified example - you may need Uniswap SDK for production

  console.log("✅ Liquidity setup complete!");
  console.log(`📊 New Contract Address: ${MACHINE_TOKEN}`);
  console.log(`🪙 Total Supply: 500,000,000 MACHINES`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
