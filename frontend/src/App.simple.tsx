import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import Wallet from './components/Wallet.basic';
import { CONTRACT_ABI } from './contractAbi';
import './index.css';

const CONTRACT_ADDRESS = '0x6Aca154A723A841B79c9eDeE0F3Eeb3A470C3378';

interface VestingData {
  total: bigint;
  claimed: bigint;
  startTime: bigint;
}

function App() {
  const [account, setAccount] = useState<string>('');
  const [isWhitelisted, setIsWhitelisted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  
  // Token amounts: 6.5M total, 40% now, 40% after 30 days, 20% after 60 days
  const TOTAL_CLAIM = 6_500_000;
  const IMMEDIATE_CLAIM = Math.floor(TOTAL_CLAIM * 0.4); // 2,600,000 now
  const VESTING_40 = Math.floor(TOTAL_CLAIM * 0.4); // 2,600,000 after 30 days
  const VESTING_20 = TOTAL_CLAIM - IMMEDIATE_CLAIM - VESTING_40; // 1,300,000 after 60 days

  const checkWalletStatus = async (address: string) => {
    try {
      console.log('Checking wallet status for:', address);
      console.log('Contract address:', CONTRACT_ADDRESS);
      
      if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS === '') {
        setError('❌ Contract address not configured');
        return;
      }
      
      const rpcUrl = import.meta.env.VITE_RPC_URL || 'https://mainnet.base.org';
      console.log('RPC URL:', rpcUrl);
      
      const readProvider = new ethers.JsonRpcProvider(rpcUrl);
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        readProvider
      );

      console.log('Calling whitelisted()...');
      const whitelisted = await contract.whitelisted(address);
      console.log('Whitelisted result:', whitelisted);
      setIsWhitelisted(whitelisted);
      setError('');
    } catch (err) {
      console.error('Error checking wallet status:', err);
      const errMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(`Error: ${errMsg}`);
    }
  };

  const handleConnect = async (address: string) => {
    setAccount(address);
    await checkWalletStatus(address);
  };

  const handleClaim = () => {
    if (!account) {
      setError('❌ Please connect your wallet first');
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmClaim = async () => {
    setLoading(true);
    setError('');

    try {
      console.log('========== CLAIM TRANSACTION START ==========');
      console.log('Account:', account);
      console.log('Contract Address:', CONTRACT_ADDRESS);
      
      // Step 0: Verify network
      console.log('Step 0: Verifying network...');
      const chainIdHex = await window.ethereum.request({ method: 'eth_chainId' });
      const chainId = parseInt(chainIdHex, 16);
      console.log('Current chain ID:', chainId);
      console.log('Expected chain ID:', 8453);
      
      if (chainId !== 8453) {
        setError('❌ Not on Base Mainnet. Please switch networks.');
        setLoading(false);
        return;
      }
      console.log('✓ Network verified');
      
      // Step 1: Try to verify account status (but don't block if it fails)
      console.log('Step 1: Checking account status...');
      try {
        const rpcUrl = import.meta.env.VITE_RPC_URL || 'https://mainnet.base.org';
        const readProvider = new ethers.JsonRpcProvider(rpcUrl);
        const contract = new ethers.Contract(
          CONTRACT_ADDRESS,
          CONTRACT_ABI,
          readProvider
        );
        
        try {
          const isWhitelisted = await contract.whitelisted(account);
          console.log('Account whitelisted:', isWhitelisted);
          
          if (!isWhitelisted) {
            setError('❌ Your account is not whitelisted');
            setLoading(false);
            return;
          }
        } catch (e) {
          console.warn('Could not check whitelist status:', e);
          // Continue anyway - let the transaction fail if not whitelisted
        }
        
        try {
          const hasClaimed = await contract.hasClaimed(account);
          console.log('Account already claimed:', hasClaimed);
          
          if (hasClaimed) {
            setError('❌ You have already claimed your tokens');
            setLoading(false);
            return;
          }
        } catch (e) {
          console.warn('Could not check claim status:', e);
          // Continue anyway
        }
      } catch (e) {
        console.warn('Account verification skipped:', e);
      }
      
      // Step 2: Send transaction directly to MetaMask
      console.log('Step 2: Sending transaction to MetaMask...');
      setError('🔔 Check MetaMask popup for confirmation...');
      
      // Properly encode the claim() function call
      const iface = new ethers.Interface(CONTRACT_ABI);
      const claimData = iface.encodeFunctionData('claim', []);
      console.log('Encoded claim data:', claimData);
      
      const valueInWei = ethers.parseEther('0.0065');
      const valueInHex = '0x' + valueInWei.toString(16);
      console.log('Value in Wei:', valueInWei.toString());
      console.log('Value in Hex:', valueInHex);
      
      const txPromise = window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [
          {
            from: account,
            to: CONTRACT_ADDRESS,
            value: valueInHex,
            data: claimData,
          },
        ],
      });
      
      // Add timeout
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('MetaMask timeout - Check if popup appeared')), 15000)
      );
      
      const txHash = await Promise.race([txPromise, timeoutPromise]);
      
      console.log('✓ Transaction sent:', txHash);
      setError('⏳ Waiting for transaction confirmation...');
      
      // Step 3: Wait for confirmation
      console.log('Step 3: Waiting for confirmation...');
      const rpcUrl = import.meta.env.VITE_RPC_URL || 'https://mainnet.base.org';
      const readProvider = new ethers.JsonRpcProvider(rpcUrl);
      let receipt = null;
      let attempts = 0;
      
      while (!receipt && attempts < 60) {
        try {
          receipt = await readProvider.getTransactionReceipt(txHash);
          if (receipt?.blockNumber) {
            console.log('✓ Transaction confirmed at block:', receipt.blockNumber);
            break;
          }
        } catch (e) {
          // Ignore
        }
        
        if (!receipt) {
          console.log('Waiting... attempt', attempts + 1);
          await new Promise(r => setTimeout(r, 2000));
          attempts++;
        }
      }
      
      if (receipt?.blockNumber) {
        console.log('========== CLAIM TRANSACTION SUCCESS ==========');
        setError('');
        alert(`✅ CLAIM SUCCESSFUL!\n\nTx: ${txHash}`);
        await checkWalletStatus(account);
      } else {
        throw new Error('Transaction confirmation timeout');
      }
    } catch (err: any) {
      console.error('========== CLAIM TRANSACTION ERROR ==========');
      console.error('Full error:', err);
      
      let errorMsg = '❌ Transaction failed';
      if (err.code === 4001 || err.message?.includes('User rejected')) {
        errorMsg = '❌ You rejected the transaction in MetaMask';
      } else if (err.message?.includes('insufficient balance')) {
        errorMsg = '❌ Insufficient balance for gas + fee';
      } else if (err.message?.includes('timeout')) {
        errorMsg = '❌ MetaMask request timed out. Make sure MetaMask extension is unlocked.';
      } else if (err.message) {
        errorMsg = `❌ ${err.message}`;
      }
      
      setError(errorMsg);
      console.error('Final error:', errorMsg);
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/2 w-96 h-96 bg-purple-500 rounded-full blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-pink-500 rounded-full blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Crypto Machine Marketing Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-extrabold mb-4">
            Turn <span className="bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">Crypto</span> Into
            <span className="bg-gradient-to-r from-blue-500 to-pink-500 bg-clip-text text-transparent"> Spendable Cash</span>
          </h1>
          <p className="text-xl text-gray-300 mb-8">Auto-convert, protect your wallet history, and pay anywhere with Visa.</p>
        </div>

        {/* Crypto Machine Feature Section */}
        <div className="bg-zinc-900 rounded-2xl p-8 border border-zinc-800 mb-12 max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">
            Crypto Machine
          </h2>
          <p className="text-zinc-300 mb-6 text-lg">
            Turn any crypto into spendable cash — instantly.
          </p>
          <ul className="space-y-3 text-zinc-300">
            <li className="flex items-start gap-3">
              <span className="text-purple-400 mt-1">•</span>
              <span>Auto-convert BTC, XMR, ZEC, SOL, TRON, ETH, USDT, USDC & EVM assets</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-purple-400 mt-1">•</span>
              <span>Single-use deposit addresses to protect wallet history</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-purple-400 mt-1">•</span>
              <span>Private spending account with clean transaction flow</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-purple-400 mt-1">•</span>
              <span>Create unlimited Visa cards and spend anywhere</span>
            </li>
          </ul>
        </div>

        {/* Wallet Connection */}
        <div className="flex justify-center mb-12">
          <Wallet onConnect={handleConnect} account={account} />
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500 bg-opacity-20 border border-red-500 rounded-lg text-red-200 backdrop-blur-sm max-w-md mx-auto">
            <p className="mb-3">⚠️ {error}</p>
            {error.includes('Base') && (
              <button
                onClick={async () => {
                  try {
                    await window.ethereum?.request({
                      method: 'wallet_switchEthereumChain',
                      params: [{ chainId: '0x2105' }],
                    });
                    setError('');
                  } catch (switchError: any) {
                    if (switchError.code === 4902) {
                      setError('Base network not found. Please add it manually in MetaMask settings.');
                    } else {
                      setError(`Failed to switch: ${switchError.message}`);
                    }
                  }
                }}
                className="mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white text-sm font-semibold transition-all"
              >
                🔄 Switch to Base Mainnet
              </button>
            )}
          </div>
        )}

        {/* Status when connected */}
        {account && (
          <div className="max-w-md mx-auto space-y-6">
            <div className="text-center bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
              <p className="text-gray-300 mb-2">Connected Wallet</p>
              <p className="font-mono text-sm font-semibold mb-4">{account.slice(0, 10)}...{account.slice(-8)}</p>
              <p className={`text-lg font-bold ${isWhitelisted ? 'text-green-400' : 'text-red-400'}`}>
                {isWhitelisted ? '✓ Whitelisted' : '✗ Not Whitelisted'}
              </p>
            </div>

            {/* Claim Card - Show only if whitelisted */}
            {isWhitelisted && (
              <div className="bg-gradient-to-br from-purple-900 to-blue-900 rounded-2xl p-8 border border-purple-500 border-opacity-50 backdrop-blur-sm">
                <h3 className="text-2xl font-bold mb-6 text-center">✨ Claim Your Tokens ✨</h3>
                
                <div className="bg-black bg-opacity-50 rounded-xl p-6 mb-6 border border-purple-500 border-opacity-30">
                  <p className="text-gray-300 text-sm mb-4">💰 Vesting Breakdown (Total: 6,500,000 MACHINES)</p>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center bg-purple-500 bg-opacity-20 rounded-lg p-3 border border-purple-500 border-opacity-50">
                      <span className="text-sm font-semibold">🔓 Claim Now (40%)</span>
                      <span className="text-lg font-bold text-purple-300">{IMMEDIATE_CLAIM.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between items-center bg-blue-500 bg-opacity-20 rounded-lg p-3 border border-blue-500 border-opacity-50">
                      <span className="text-sm font-semibold">📅 After 30 Days (40%)</span>
                      <span className="text-lg font-bold text-blue-300">{VESTING_40.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between items-center bg-pink-500 bg-opacity-20 rounded-lg p-3 border border-pink-500 border-opacity-50">
                      <span className="text-sm font-semibold">⏳ After 60 Days (20%)</span>
                      <span className="text-lg font-bold text-pink-300">{VESTING_20.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-500 bg-opacity-10 rounded-xl p-4 mb-6 border border-blue-500 border-opacity-30">
                  <p className="text-sm text-blue-200">
                    💳 Fee: <span className="font-bold">0.0065 ETH</span> (one-time payment)
                  </p>
                  <p className="text-xs text-blue-300 mt-2">
                    ⚠️ Make sure you're on <span className="font-bold">Base Mainnet</span> and have at least 0.01 ETH for gas + fee
                  </p>
                </div>

                <button
                  onClick={handleClaim}
                  disabled={loading}
                  className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-bold transition-all shadow-lg text-white"
                >
                  {loading ? '⏳ Processing...' : '🎉 Claim Now'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* OKX Wallet Style Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 backdrop-blur-md p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
              <h2 className="text-xl font-bold text-white">Confirm Transaction</h2>
              <p className="text-blue-100 text-sm mt-1">MACHINES Token Claim</p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Send Section */}
              <div>
                <p className="text-gray-500 text-sm font-semibold mb-3">You Send</p>
                <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-3xl font-bold text-gray-900">0.0065</p>
                      <p className="text-gray-500 text-sm mt-1">ETH</p>
                    </div>
                    <div className="text-4xl">💳</div>
                  </div>
                </div>
              </div>

              {/* Divider with arrow */}
              <div className="flex justify-center">
                <div className="bg-gradient-to-b from-blue-100 to-blue-50 rounded-full p-2 border border-blue-200">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>
              </div>

              {/* Receive Section */}
              <div>
                <p className="text-gray-500 text-sm font-semibold mb-3">You Receive</p>
                <div className="bg-blue-50 rounded-2xl p-4 border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-3xl font-bold text-blue-900">{TOTAL_CLAIM.toLocaleString()}</p>
                      <p className="text-blue-600 text-sm mt-1 font-semibold">MACHINES</p>
                    </div>
                    <div className="text-4xl">🎁</div>
                  </div>
                </div>
              </div>

              {/* Vesting Info */}
              <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200">
                <p className="text-amber-900 text-sm font-semibold mb-3">📅 Vesting Schedule</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-amber-800">
                    <span>Immediate</span>
                    <span className="font-bold">{IMMEDIATE_CLAIM.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-amber-800">
                    <span>After 30 Days</span>
                    <span className="font-bold">{VESTING_40.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-amber-800">
                    <span>After 60 Days</span>
                    <span className="font-bold">{VESTING_20.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Network Info */}
              <div className="bg-green-50 rounded-2xl p-4 border border-green-200">
                <p className="text-green-900 text-sm font-semibold">✓ Base Mainnet Connected</p>
                <p className="text-green-700 text-xs mt-1">Chain ID: 8453</p>
              </div>
            </div>

            {/* Footer - Action Buttons */}
            <div className="bg-gray-50 px-6 py-4 flex gap-3 border-t border-gray-200">
              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  setLoading(false);
                }}
                className="flex-1 px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-900 font-bold rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmClaim}
                disabled={loading}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all shadow-lg"
              >
                {loading ? '⏳ Processing...' : '✓ Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
