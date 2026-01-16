# Web3 MACHINES dApp - Complete Setup Guide

## 📋 Project Overview

This is a production-ready full-stack Web3 application for claiming Machine (MACHINES) tokens with a vesting schedule.

**Features:**
- ✅ Upgradeable ERC20 smart contract (UUPS pattern)
- ✅ Whitelist-based claiming system
- ✅ 0.0065 ETH paywall
- ✅ 60-day vesting schedule
- ✅ Modern React frontend
- ✅ MetaMask wallet integration
- ✅ Real-time vesting progress tracking

## 🚀 Quick Start

### 1. Backend Setup

```bash
# Install root dependencies
npm install

# Compile smart contract
npm run compile

# Run tests
npm run test
```

### 2. Deploy to Local Network

```bash
# Terminal 1: Start local Hardhat node
npm run node

# Terminal 2: Deploy contract
npm run deploy
```

**Output:**
```
✅ Proxy deployed to: 0x5FbDB2315678afccb333f8a9c604662830dce512
✅ Treasury address: 0x4e42bd090a58d8CC7a99C540b04492B31777096A
```

Save the **proxy address** - you'll need it for the frontend!

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
echo "VITE_CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8a9c604662830dce512" > .env.local
echo "VITE_CHAIN_ID=31337" >> .env.local

# Start dev server
npm run dev
```

The frontend will open at `http://localhost:3000`

## 📝 Smart Contract Details

### Contract Specifications

| Property | Value |
|----------|-------|
| **Name** | Machine |
| **Symbol** | MACHINES |
| **Total Supply** | 100,000,000,000 (18 decimals) |
| **Claim Amount** | 2,500,000 per user |
| **Claim Price** | 0.0065 ETH |
| **Treasury** | 0x4e42bd090a58d8CC7a99C540b04492B31777096A |

### Vesting Schedule

Users who claim receive tokens in this schedule:

```
Claim Transaction
│
├─ 40% (1,000,000) → Immediate
├─ 40% (1,000,000) → After 30 days
└─ 20% (500,000)   → After 60 days
```

Users must call `claimVested()` to release vested tokens.

### Admin Functions

```solidity
// Whitelist an address
whitelist(address user, bool status)

// Withdraw ETH to treasury
withdrawETH()
```

## 🧪 Testing

### Run Test Suite

```bash
npm run test
```

### Manual Testing Steps

1. **Whitelist a user:**
   ```bash
   npx hardhat run scripts/whitelist.ts --network localhost
   ```

2. **Test claim:**
   - Connect MetaMask to localhost (ChainID: 31337)
   - Click "Connect MetaMask"
   - Should show "✓ Whitelisted"
   - Click "Claim Now"
   - Approve transaction with 0.0065 ETH

3. **Test vesting:**
   - After claim, "Vesting Progress" section appears
   - Can see unlocked tokens after 30/60 days
   - Click "Claim MACHINES" to release vested tokens

## 🌐 Deployment to Public Networks

### Prerequisites

1. Create `.env` file:
```bash
PRIVATE_KEY=your_private_key_without_0x
MAINNET_RPC=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
SEPOLIA_RPC=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY
BSC_RPC=https://bsc-dataseed.binance.org
ARBITRUM_RPC=https://arb1.arbitrum.io/rpc
```

2. Get testnet ETH:
   - **Sepolia:** https://www.alchemy.com/faucets/ethereum-sepolia
   - **BSC Testnet:** https://testnet.binance.org/faucet-smart

### Deploy to Sepolia Testnet

```bash
npm run deploy:sepolia
```

Expected output:
```
Deploying MachineTokenUpgradeable...
✅ Proxy deployed to: 0x...
✅ Treasury address: 0x4e42bd090a58d8CC7a99C540b04492B31777096A
```

### Deploy to Mainnet

```bash
npm run deploy:mainnet
```

⚠️ **WARNING:** Always test on testnet first!

### Deploy to BSC

```bash
npm run deploy:bsc
```

### Deploy to Arbitrum

```bash
npm run deploy:arbitrum
```

## 🎨 Frontend Configuration

### Update Contract Address

After deployment, update the frontend environment:

```bash
cd frontend
echo "VITE_CONTRACT_ADDRESS=0x..." > .env.local
echo "VITE_CHAIN_ID=1" >> .env.local
```

Chain IDs:
- Ethereum Mainnet: `1`
- Sepolia: `11155111`
- BSC Mainnet: `56`
- Arbitrum: `42161`
- Localhost: `31337`

### Build for Production

```bash
cd frontend
npm run build

# Preview production build
npm run preview
```

## 📦 Project Structure

```
machines-claim/
├── contracts/
│   └── MachineTokenUpgradeable.sol     # Smart contract
├── scripts/
│   ├── deploy.ts                       # Deployment script
│   └── whitelist.ts                    # Whitelisting helper
├── test/
│   └── MachineToken.test.ts            # Smart contract tests
├── frontend/
│   ├── src/
│   │   ├── App.tsx                     # Main app component
│   │   ├── components/
│   │   │   ├── Wallet.tsx              # Wallet connection
│   │   │   ├── ClaimCard.tsx           # Claim interface
│   │   │   └── VestingProgress.tsx     # Vesting visualization
│   │   └── index.css                   # Tailwind styles
│   ├── package.json
│   └── vite.config.ts
├── hardhat.config.ts
├── package.json
└── README.md
```

## 🔒 Security Considerations

- **Whitelist Protection:** Prevents Sybil attacks
- **Double Claim Prevention:** Each address can only claim once
- **UUPS Proxy:** Allows secure contract upgrades
- **Owner Controls:** Only owner can whitelist and manage treasury
- **Exact ETH Amount:** Prevents overpayment/underpayment

## 🐛 Troubleshooting

### Issue: MetaMask not connecting

**Solution:**
1. Ensure Hardhat node is running on port 8545
2. Add network to MetaMask:
   - Network Name: `Hardhat Localhost`
   - RPC URL: `http://127.0.0.1:8545`
   - Chain ID: `31337`
   - Currency: `ETH`

### Issue: Contract address not found

**Solution:**
- Deploy contract first: `npm run deploy`
- Update `VITE_CONTRACT_ADDRESS` in `frontend/.env.local`

### Issue: Vesting not updating

**Solution:**
- Wait for blockchain to confirm transaction
- Refresh page after vesting unlocks
- Check balance with `balanceOf()` call

## 📚 Useful Commands

```bash
# Hardhat
npx hardhat compile              # Compile contracts
npx hardhat test                 # Run tests
npx hardhat node                 # Start local network
npx hardhat run scripts/deploy.ts # Deploy

# Frontend
cd frontend && npm run dev       # Start dev server
cd frontend && npm run build     # Build for production
cd frontend && npm run preview   # Preview production build

# Ethers.js (useful in Hardhat console)
npx hardhat console
```

## 🔗 Useful Links

- [OpenZeppelin Upgradeable](https://docs.openzeppelin.com/contracts/4.x/upgradeable)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Ethers.js Documentation](https://docs.ethers.org/v6/)
- [Tailwind CSS](https://tailwindcss.com/)

## 📄 License

MIT - See LICENSE file

---

**Need Help?** Check the contract comments for detailed function documentation!
