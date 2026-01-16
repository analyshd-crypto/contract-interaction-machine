import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import Wallet from './components/Wallet';
import ClaimCard from './components/ClaimCard';
import VestingProgress from './components/VestingProgress';
import { CONTRACT_ABI } from './contractAbi';
import './index.css';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

interface VestingData {
  total: bigint;
  claimed: bigint;
  startTime: bigint;
}

function App() {
  const [account, setAccount] = useState<string>('');
  const [isWhitelisted, setIsWhitelisted] = useState(false);
  const [hasClaimed, setHasClaimed] = useState(false);
  const [vestingData, setVestingData] = useState<VestingData | null>(null);
  const [userBalance, setUserBalance] = useState<bigint>(0n);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const checkWalletStatus = async (address: string) => {
    try {
      if (!window.ethereum) {
        setError('Please install MetaMask');
        return;
      }

      if (!CONTRACT_ADDRESS) {
        setError('Contract address not configured. Please check .env.local');
        return;
      }

      console.log('Checking wallet status for:', address);
      console.log('Contract address:', CONTRACT_ADDRESS);

      const rpcUrl = import.meta.env.VITE_RPC_URL || 'https://mainnet.base.org';
      console.log('Using read RPC:', rpcUrl);

      // Use a JSON-RPC provider for read-only calls to avoid provider injection issues
      const readProvider = new ethers.JsonRpcProvider(rpcUrl);
      const network = await readProvider.getNetwork();
      console.log('Read provider network:', network.chainId, network.name);

      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        readProvider
      );

      console.log('Fetching wallet data...');
      const [whitelisted, claimed, vesting, balance] = await Promise.all([
        contract.whitelisted(address),
        contract.hasClaimed(address),
        contract.vestings(address),
        contract.balanceOf(address),
      ]);

      console.log('Wallet data fetched successfully');
      console.log('Whitelisted:', whitelisted, 'Claimed:', claimed);

      setIsWhitelisted(whitelisted);
      setHasClaimed(claimed);
      setVestingData(vesting);
      setUserBalance(balance);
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

  const handleClaim = async () => {
    if (!account || !window.ethereum || !CONTRACT_ADDRESS) return;

    setLoading(true);
    setError('');

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      );

      const tx = await contract.claim({
        value: ethers.parseEther('0.0065'),
      });

      await tx.wait();
      await checkWalletStatus(account);
    } catch (err: any) {
      setError(err.reason || 'Claim failed');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimVested = async () => {
    if (!account || !window.ethereum || !CONTRACT_ADDRESS) return;

    setLoading(true);
    setError('');

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      );

      const tx = await contract.claimVested();
      await tx.wait();
      await checkWalletStatus(account);
    } catch (err: any) {
      setError(err.reason || 'Claim vested failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-10">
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

        {/* Wallet Section */}
        <div className="mb-8 flex justify-center">
          <Wallet onConnect={handleConnect} account={account} />
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500 bg-opacity-20 border border-red-500 rounded-lg text-red-200 backdrop-blur-sm">
            ⚠️ {error}
          </div>
        )}

        {/* Main Content */}
        {account ? (
          <div className="space-y-8">
            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-purple-500 border-opacity-30 rounded-xl p-6 backdrop-blur-sm">
                <p className="text-gray-400 text-sm mb-2 font-semibold">Whitelist Status</p>
                <p className={`text-3xl font-bold ${isWhitelisted ? 'text-green-400' : 'text-red-400'}`}>
                  {isWhitelisted ? '✓' : '✗'}
                </p>
                <p className="text-gray-300 mt-2">{isWhitelisted ? 'Whitelisted' : 'Not Whitelisted'}</p>
              </div>

              <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-blue-500 border-opacity-30 rounded-xl p-6 backdrop-blur-sm">
                <p className="text-gray-400 text-sm mb-2 font-semibold">Claim Status</p>
                <p className={`text-3xl font-bold ${hasClaimed ? 'text-blue-400' : 'text-yellow-400'}`}>
                  {hasClaimed ? '✓' : '○'}
                </p>
                <p className="text-gray-300 mt-2">{hasClaimed ? 'Claimed' : 'Available'}</p>
              </div>

              <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-green-500 border-opacity-30 rounded-xl p-6 backdrop-blur-sm">
                <p className="text-gray-400 text-sm mb-2 font-semibold">Your Balance</p>
                <p className="text-3xl font-bold text-green-400">
                  {(userBalance / BigInt(1e18)).toString()}
                </p>
                <p className="text-gray-300 mt-2">MACHINES</p>
              </div>
            </div>

            {/* Claim Card */}
            {isWhitelisted && !hasClaimed && (
              <ClaimCard
                onClaim={handleClaim}
                loading={loading}
              />
            )}

            {/* Vesting Progress */}
            {hasClaimed && vestingData && (
              <VestingProgress
                vestingData={vestingData}
                onClaimVested={handleClaimVested}
                loading={loading}
              />
            )}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-12 backdrop-blur-sm max-w-md mx-auto">
              <p className="text-gray-400 mb-6 text-lg">Connect your wallet to claim your MACHINES tokens</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
