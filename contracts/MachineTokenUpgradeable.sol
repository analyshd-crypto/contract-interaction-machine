// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts-upgradeable/token/ERC20/ERC20Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";

contract MachineTokenUpgradeable is
    Initializable,
    ERC20Upgradeable,
    OwnableUpgradeable,
    UUPSUpgradeable
{
    uint256 public constant TOTAL_SUPPLY = 100_000_000_000 * 1e18;
    uint256 public constant CLAIM_AMOUNT = 6_500_000 * 1e18;
    uint256 public constant CLAIM_PRICE = 0.0065 ether;

    address public treasury;

    struct Vesting {
        uint256 total;
        uint256 claimed;
        uint256 startTime;
    }

    mapping(address => bool) public whitelisted;
    mapping(address => bool) public hasClaimed;
    mapping(address => Vesting) public vestings;

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    function initialize(address _treasury) public initializer {
        __ERC20_init("Machine", "MACHINES");
        __Ownable_init(msg.sender);
        __UUPSUpgradeable_init();

        treasury = _treasury;
        _mint(address(this), TOTAL_SUPPLY);
    }

    function whitelist(address user, bool status) external onlyOwner {
        whitelisted[user] = status;
    }

    function claim() external payable {
        require(whitelisted[msg.sender], "Not whitelisted");
        require(!hasClaimed[msg.sender], "Already claimed");
        require(msg.value == CLAIM_PRICE, "Wrong ETH amount");

        hasClaimed[msg.sender] = true;

        uint256 immediate = (CLAIM_AMOUNT * 40) / 100;
        uint256 vested = CLAIM_AMOUNT - immediate;

        _transfer(address(this), msg.sender, immediate);

        vestings[msg.sender] = Vesting({
            total: vested,
            claimed: 0,
            startTime: block.timestamp
        });
    }

    function claimVested() external {
        Vesting storage v = vestings[msg.sender];
        require(v.total > 0, "No vesting");

        uint256 releasable;

        if (block.timestamp >= v.startTime + 60 days) {
            releasable = v.total;
        } else if (block.timestamp >= v.startTime + 30 days) {
            releasable = (v.total * 40) / 100;
        } else {
            revert("Nothing to claim yet");
        }

        releasable -= v.claimed;
        require(releasable > 0, "Nothing to claim");

        v.claimed += releasable;
        _transfer(address(this), msg.sender, releasable);
    }

    function withdrawETH() external onlyOwner {
        payable(treasury).transfer(address(this).balance);
    }

    function _authorizeUpgrade(address) internal override onlyOwner {}

    receive() external payable {}
}
