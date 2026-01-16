# Machines Claim - Full-Stack Web3 dApp

A complete Web3 application for claiming Machine (MACHINES) tokens with vesting schedule.

## Features

✅ **Smart Contract (Solidity)**
- ERC20 token (Machine/MACHINES)
- Upgradeable UUPS proxy pattern
- Whitelist-based claiming
- Payable claim function (0.0065 ETH)
- Vesting schedule (40% immediate, 40% at 30 days, 20% at 60 days)
- Owner admin controls
- Treasury withdrawal

✅ **Frontend (React + Ethers.js)**
- MetaMask wallet connection
- Real-time whitelist status
- Claimable tokens display
- Vesting progress visualization
- Responsive design (mobile + desktop)
- Dark mode UI with gradient buttons
- Network detection (Ethereum, BSC, Arbitrum)
- Error handling and user feedback

## Project Structure

```
machines-claim/
├── contracts/
│   └── MachineTokenUpgradeable.sol
├── scripts/
│   └── deploy.ts
├── test/
│   └── MachineToken.test.ts
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   ├── hooks/
│   │   └── index.css
│   ├── package.json
│   └── vite.config.ts
├── hardhat.config.ts
├── package.json
└── README.md
```

## Getting Started

### Backend Setup

```bash
# Install dependencies
npm install

# Compile smart contracts
npm run compile

# Run tests
npm run test

# Start local node
npm run node

# Deploy (in another terminal)
npm run deploy
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Deployment

### Sepolia Testnet
```bash
PRIVATE_KEY=your_key SEPOLIA_RPC=your_rpc npm run deploy:sepolia
```

### Mainnet
```bash
PRIVATE_KEY=your_key MAINNET_RPC=your_rpc npm run deploy:mainnet
```

### BSC
```bash
PRIVATE_KEY=your_key BSC_RPC=your_rpc npm run deploy:bsc
```

### Arbitrum
```bash
PRIVATE_KEY=your_key ARBITRUM_RPC=your_rpc npm run deploy:arbitrum
```

## Configuration

Create a `.env` file in the root directory:

```
PRIVATE_KEY=your_private_key
MAINNET_RPC=your_mainnet_rpc
SEPOLIA_RPC=your_sepolia_rpc
BSC_RPC=your_bsc_rpc
ARBITRUM_RPC=your_arbitrum_rpc
REPORT_GAS=true
```

## Contract Details

- **Name:** Machine
- **Symbol:** MACHINES
- **Total Supply:** 100,000,000,000 tokens (18 decimals)
- **Claim Amount:** 2,500,000 tokens per user
- **Claim Price:** 0.0065 ETH
- **Treasury:** 0x4e42bd090a58d8CC7a99C540b04492B31777096A

## Vesting Schedule

- **Immediate:** 40% (1,000,000 tokens)
- **After 30 days:** 40% (1,000,000 tokens)
- **After 60 days:** 20% (500,000 tokens)

Users must call `claimVested()` to release vested tokens after the unlock periods.

## Security

- OpenZeppelin Upgradeable contracts
- UUPS proxy pattern for secure upgrades
- Whitelist protection against Sybil attacks
- Prevention of double claiming
- Owner-only admin functions

## Tech Stack

- **Backend:** Solidity ^0.8.20, OpenZeppelin Upgradeable
- **Deployment:** Hardhat, TypeScript
- **Frontend:** React, Ethers.js v6, Tailwind CSS, Vite
- **Testing:** Chai, Hardhat

## License

MIT
