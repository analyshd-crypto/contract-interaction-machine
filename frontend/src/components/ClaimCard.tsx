import React from 'react';

interface ClaimCardProps {
  onClaim: () => void;
  loading: boolean;
}

const ClaimCard: React.FC<ClaimCardProps> = ({ onClaim, loading }) => {
  return (
    <div className="bg-gradient-to-br from-purple-600 via-blue-600 to-pink-600 rounded-2xl p-1">
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold mb-2">Claim your tokens</h2>
            <p className="text-gray-400">You are eligible for the airdrop. View your tokens below and claim</p>
          </div>
          <div className="text-3xl">💎</div>
        </div>

        <div className="space-y-4 mb-8">
          <div className="bg-gray-800 bg-opacity-50 rounded-lg p-4">
            <p className="text-gray-400 text-sm mb-1">Claim Amount</p>
            <p className="text-2xl font-bold">6,500,000 <span className="text-gray-400 text-lg">MACHINES</span></p>
          </div>

          <div className="bg-gray-800 bg-opacity-50 rounded-lg p-4">
            <p className="text-gray-400 text-sm mb-1">ETH Required</p>
            <p className="text-2xl font-bold text-orange-400">0.0065 ETH</p>
          </div>

          <div className="bg-blue-500 bg-opacity-10 border border-blue-500 border-opacity-30 rounded-lg p-4">
            <p className="text-sm text-blue-300">
              📅 <strong>Vesting Schedule:</strong><br />
              • 40% (2.6M) released immediately<br />
              • 40% (2.6M) after 30 days<br />
              • 20% (1.3M) after 60 days
            </p>
          </div>
        </div>

        <button
          onClick={onClaim}
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 disabled:opacity-50 rounded-lg font-bold text-lg transition-all shadow-lg hover:shadow-xl"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <span className="animate-spin mr-2">⏳</span>
              Processing...
            </span>
          ) : (
            '✨ Claim Tokens Now'
          )}
        </button>

        <p className="text-center text-gray-500 text-sm mt-4">
          Thanks for being an early participant of the community. Keep going!
        </p>
      </div>
    </div>
  );
};

export default ClaimCard;
