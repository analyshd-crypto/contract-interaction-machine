import express, { Request, Response } from 'express';
import cors from 'cors';
import { ethers } from 'ethers';

const app = express();
const PORT = process.env.PORT || 3001;

// Contract details
const CONTRACT_ADDRESS = '0x6Aca154A723A841B79c9eDeE0F3Eeb3A470C3378';
const RPC_URL = 'https://mainnet.base.org';

const CONTRACT_ABI = [
  'function whitelisted(address user) view returns (bool)',
  'function hasClaimed(address user) view returns (bool)',
  'function vestings(address user) view returns (uint256 total, uint256 claimed, uint256 startTime)',
  'function claim() payable',
];

// Middleware
app.use(cors());
app.use(express.json());

// Create provider
const provider = new ethers.JsonRpcProvider(RPC_URL);
const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

// Routes

/**
 * Check if address is whitelisted
 * GET /api/whitelist/:address
 */
app.get('/api/whitelist/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    
    if (!ethers.isAddress(address)) {
      return res.status(400).json({ error: 'Invalid address' });
    }

    const isWhitelisted = await contract.whitelisted(address);
    
    res.json({
      success: true,
      address,
      whitelisted: isWhitelisted,
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

/**
 * Check claim status
 * GET /api/claim-status/:address
 */
app.get('/api/claim-status/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    
    if (!ethers.isAddress(address)) {
      return res.status(400).json({ error: 'Invalid address' });
    }

    const hasClaimed = await contract.hasClaimed(address);
    const isWhitelisted = await contract.whitelisted(address);
    
    res.json({
      success: true,
      address,
      whitelisted: isWhitelisted,
      hasClaimed,
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

/**
 * Get vesting info
 * GET /api/vesting/:address
 */
app.get('/api/vesting/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    
    if (!ethers.isAddress(address)) {
      return res.status(400).json({ error: 'Invalid address' });
    }

    const vesting = await contract.vestings(address);
    
    res.json({
      success: true,
      address,
      vesting: {
        total: vesting.total.toString(),
        claimed: vesting.claimed.toString(),
        startTime: vesting.startTime.toString(),
      },
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

/**
 * Get all user info
 * GET /api/user-info/:address
 */
app.get('/api/user-info/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;
    
    if (!ethers.isAddress(address)) {
      return res.status(400).json({ error: 'Invalid address' });
    }

    const [whitelisted, hasClaimed, vesting] = await Promise.all([
      contract.whitelisted(address),
      contract.hasClaimed(address),
      contract.vestings(address),
    ]);
    
    res.json({
      success: true,
      address,
      whitelisted,
      hasClaimed,
      vesting: {
        total: vesting.total.toString(),
        claimed: vesting.claimed.toString(),
        startTime: vesting.startTime.toString(),
      },
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

/**
 * Health check
 * GET /health
 */
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'ok',
    contract: CONTRACT_ADDRESS,
    network: 'Base Mainnet',
  });
});

// Error handling
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 API Server running on http://localhost:${PORT}`);
  console.log(`📋 Contract: ${CONTRACT_ADDRESS}`);
  console.log(`🔗 Network: Base Mainnet`);
});

export default app;
