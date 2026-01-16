import { expect } from "chai";
import { ethers, upgrades } from "hardhat";

describe("MachineTokenUpgradeable", function () {
  let machine: any;
  let owner: any;
  let user1: any;
  let treasury: any;

  const TREASURY_ADDRESS = "0x4e42bd090a58d8CC7a99C540b04492B31777096A";
  const CLAIM_PRICE = ethers.parseEther("0.0065");
  const CLAIM_AMOUNT = ethers.parseEther("2500000");

  beforeEach(async function () {
    [owner, user1, treasury] = await ethers.getSigners();

    const Machine = await ethers.getContractFactory("MachineTokenUpgradeable");
    machine = await upgrades.deployProxy(
      Machine,
      [TREASURY_ADDRESS],
      { initializer: "initialize" }
    );

    await machine.waitForDeployment();
  });

  it("Should initialize with correct name and symbol", async function () {
    expect(await machine.name()).to.equal("Machine");
    expect(await machine.symbol()).to.equal("MACHINES");
  });

  it("Should have correct total supply in contract", async function () {
    const contractBalance = await machine.balanceOf(await machine.getAddress());
    expect(contractBalance).to.equal(
      ethers.parseEther("100000000000")
    );
  });

  it("Should allow whitelisting", async function () {
    await machine.whitelist(user1.address, true);
    expect(await machine.whitelisted(user1.address)).to.equal(true);
  });

  it("Should allow claim with correct ETH amount", async function () {
    await machine.whitelist(user1.address, true);

    await user1.sendTransaction({
      to: await machine.getAddress(),
      value: CLAIM_PRICE,
      data: machine.interface.encodeFunctionData("claim"),
    });

    const balance = await machine.balanceOf(user1.address);
    const immediate = (CLAIM_AMOUNT * 40n) / 100n;
    expect(balance).to.equal(immediate);
  });

  it("Should prevent double claim", async function () {
    await machine.whitelist(user1.address, true);

    await user1.sendTransaction({
      to: await machine.getAddress(),
      value: CLAIM_PRICE,
      data: machine.interface.encodeFunctionData("claim"),
    });

    await expect(
      user1.sendTransaction({
        to: await machine.getAddress(),
        value: CLAIM_PRICE,
        data: machine.interface.encodeFunctionData("claim"),
      })
    ).to.be.rejected;
  });
});
