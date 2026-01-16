import React, { useRef } from 'react';
import { ethers } from 'ethers';
// WalletConnect v1 provider (works with many wallets via QR)
import WalletConnectProvider from '@walletconnect/web3-provider';

interface WalletProps {
  onConnect: (address: string) => void;
  account: string;
}

const Wallet: React.FC<WalletProps> = ({ onConnect, account }) => {
  const providerRef = useRef<any>(null);

  const handleConnect = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask');
      return;
    }

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts && accounts.length > 0) {
        onConnect(accounts[0]);
      }
    } catch (error) {
      console.error('Connection failed:', error);
    }
  };

  const handleWalletConnect = async () => {
    try {
      const rpcUrl = import.meta.env.VITE_RPC_URL || 'https://mainnet.base.org';
      const provider = new WalletConnectProvider({
        rpc: { 8453: rpcUrl },
      });

      // Enable session (triggers QR Code modal)
      await provider.enable();
      providerRef.current = provider;

      const ethersProvider = new ethers.BrowserProvider(provider as any);
      const signer = await ethersProvider.getSigner();
      const address = await signer.getAddress();
      onConnect(address);
    } catch (err) {
      console.error('WalletConnect failed:', err);
      alert('WalletConnect failed. See console for details.');
    }
  };

  const handleDisconnect = () => {
    // Disconnect WalletConnect session if present
    try {
      const p: any = providerRef.current;
      if (p && typeof p.disconnect === 'function') p.disconnect();
    } catch (e) {
      // ignore
    }
    onConnect('');
  };

  return (
    <div className="flex items-center gap-4">
      {account ? (
        <>
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl px-6 py-3 backdrop-blur-sm border border-purple-400 border-opacity-30">
            <p className="text-sm text-gray-300 mb-1">Connected Wallet</p>
            <p className="font-mono text-sm font-semibold">{account.slice(0, 10)}...{account.slice(-8)}</p>
          </div>
          <button
            onClick={handleDisconnect}
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition-all border border-gray-600 hover:border-gray-500"
          >
            Disconnect
          </button>
        </>
      ) : (
        <div className="flex gap-3">
          <button
            onClick={handleConnect}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 rounded-lg font-bold transition-all shadow-lg hover:shadow-xl border border-purple-400 border-opacity-30"
          >
            🦊 MetaMask
          </button>
          <button
            onClick={handleWalletConnect}
            className="px-6 py-3 bg-gray-800 hover:bg-gray-700 rounded-lg font-semibold transition-all border border-gray-600"
          >
            📱 WalletConnect
          </button>
        </div>
      )}
    </div>
  );
};

export default Wallet;
