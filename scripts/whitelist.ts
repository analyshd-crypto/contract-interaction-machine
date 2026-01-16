const { ethers } = require("hardhat");

async function main() {
  console.log("🔐 Whitelisting Address...\n");

  const [deployer] = await ethers.getSigners();
  const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "";

  if (!CONTRACT_ADDRESS) {
    console.error("❌ Please set CONTRACT_ADDRESS in .env");
    console.log("\nExample: CONTRACT_ADDRESS=0x3e7AA1105C3776620bEcb1dC685ff61371bDa257");
    process.exit(1);
  }

  const ABI = [
    "function whitelist(address user, bool status) external",
  ];

  const contract = new ethers.Contract(
    CONTRACT_ADDRESS,
    ABI,
    deployer
  );

  // Get addresses to whitelist
  const addressesToWhitelist = [];

  // Add from environment if provided
  if (process.env.WHITELIST_ADDRESS) {
    addressesToWhitelist.push(process.env.WHITELIST_ADDRESS);
  }

  if (addressesToWhitelist.length === 0) {
    console.error("❌ Please set WHITELIST_ADDRESS in .env");
    process.exit(1);
  }

  console.log(`📝 Contract Address: ${CONTRACT_ADDRESS}`);
  console.log(`👤 Deployer: ${deployer.address}\n`);

  for (const address of addressesToWhitelist) {
    if (!ethers.isAddress(address)) {
      console.log(`⚠️  Skipping invalid address: ${address}`);
      continue;
    }

    try {
      console.log(`⏳ Whitelisting: ${address}`);
      const tx = await contract.whitelist(address, true);
      console.log(`📤 Transaction sent: ${tx.hash}`);
      const receipt = await tx.wait();
      console.log(`✅ Success! Block: ${receipt.blockNumber}\n`);
    } catch (err: any) {
      console.log(`❌ Failed: ${err.message}\n`);
    }
  }

  console.log("✨ Whitelist operation complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
