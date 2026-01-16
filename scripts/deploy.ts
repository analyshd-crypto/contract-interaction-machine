const { ethers, upgrades } = require("hardhat");

async function main() {
  console.log("Deploying MachineTokenUpgradeable...");

  const TREASURY_ADDRESS = "0x4e42bd090a58d8CC7a99C540b04492B31777096A";

  // Get the signer
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const Machine = await ethers.getContractFactory("MachineTokenUpgradeable", deployer);

  const proxy = await upgrades.deployProxy(
    Machine,
    [TREASURY_ADDRESS],
    { initializer: "initialize" }
  );

  await proxy.waitForDeployment();
  const proxyAddress = await proxy.getAddress();

  console.log("✅ Proxy deployed to:", proxyAddress);
  console.log("✅ Treasury address:", TREASURY_ADDRESS);
  console.log("\n📝 Save this proxy address for the frontend!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
