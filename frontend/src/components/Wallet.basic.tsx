import React from 'react';

interface WalletProps {
  onConnect: (address: string) => void;
  account: string;
}

const Wallet: React.FC<WalletProps> = ({ onConnect, account }) => {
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
      alert('Failed to connect wallet');
    }
  };

  const handleDisconnect = () => {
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
        <button
          onClick={handleConnect}
          className="px-8 py-3 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 rounded-lg font-bold transition-all shadow-lg hover:shadow-xl border border-purple-400 border-opacity-30"
        >
          🦊 Connect MetaMask
        </button>
      )}
    </div>
  );
};

export default Wallet;
