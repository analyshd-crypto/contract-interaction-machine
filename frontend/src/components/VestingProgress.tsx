import React, { useMemo, useState, useEffect } from 'react';

interface VestingData {
  total: bigint;
  claimed: bigint;
  startTime: bigint;
}

interface VestingProgressProps {
  vestingData: VestingData;
  onClaimVested: () => void;
  loading: boolean;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const VestingProgress: React.FC<VestingProgressProps> = ({
  vestingData,
  onClaimVested,
  loading,
}) => {
  const [timeLeft30d, setTimeLeft30d] = useState<TimeLeft | null>(null);
  const [timeLeft60d, setTimeLeft60d] = useState<TimeLeft | null>(null);

  const vestingInfo = useMemo(() => {
    const now = BigInt(Math.floor(Date.now() / 1000));
    const startTime = vestingData.startTime;
    const day30 = startTime + BigInt(30 * 24 * 60 * 60);
    const day60 = startTime + BigInt(60 * 24 * 60 * 60);

    const total = vestingData.total;
    const claimed = vestingData.claimed;
    const remaining = total - claimed;

    let unlockedAmount = 0n;
    let nextUnlock = '';
    let progress = 0;
    let stage = '';

    if (now >= day60) {
      unlockedAmount = remaining;
      nextUnlock = 'All vested!';
      progress = 100;
      stage = '3';
    } else if (now >= day30) {
      unlockedAmount = (total * 40n) / 100n - claimed;
      nextUnlock = 'Day 60';
      progress = 66;
      stage = '2';
    } else {
      unlockedAmount = 0n;
      nextUnlock = 'Day 30';
      progress = 33;
      stage = '1';
    }

    return {
      total: (total / BigInt(1e18)).toString(),
      claimed: (claimed / BigInt(1e18)).toString(),
      remaining: (remaining / BigInt(1e18)).toString(),
      unlockedAmount: (unlockedAmount / BigInt(1e18)).toString(),
      nextUnlock,
      progress,
      stage,
      day30Timestamp: Number(day30),
      day60Timestamp: Number(day60),
      nowTimestamp: Number(now),
    };
  }, [vestingData]);

  // Calculate time left
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = Math.floor(Date.now() / 1000);

      // Time until 30 days
      if (vestingInfo.nowTimestamp < vestingInfo.day30Timestamp) {
        const secondsLeft = vestingInfo.day30Timestamp - now;
        setTimeLeft30d({
          days: Math.floor(secondsLeft / (24 * 60 * 60)),
          hours: Math.floor((secondsLeft % (24 * 60 * 60)) / (60 * 60)),
          minutes: Math.floor((secondsLeft % (60 * 60)) / 60),
          seconds: secondsLeft % 60,
        });
      } else {
        setTimeLeft30d(null);
      }

      // Time until 60 days
      if (vestingInfo.nowTimestamp < vestingInfo.day60Timestamp) {
        const secondsLeft = vestingInfo.day60Timestamp - now;
        setTimeLeft60d({
          days: Math.floor(secondsLeft / (24 * 60 * 60)),
          hours: Math.floor((secondsLeft % (24 * 60 * 60)) / (60 * 60)),
          minutes: Math.floor((secondsLeft % (60 * 60)) / 60),
          seconds: secondsLeft % 60,
        });
      } else {
        setTimeLeft60d(null);
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [vestingInfo]);

  const TimeDisplay = ({ time, label }: { time: TimeLeft | null; label: string }) => {
    if (!time) {
      return (
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 bg-opacity-20 border border-green-500 border-opacity-50 rounded-lg p-4">
          <p className="text-green-400 text-center font-semibold">{label} Unlocked! ✓</p>
        </div>
      );
    }

    return (
      <div className="bg-gray-800 bg-opacity-50 rounded-lg p-4">
        <p className="text-gray-400 text-sm mb-3 font-semibold">{label}</p>
        <div className="grid grid-cols-4 gap-2">
          <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg p-2 text-center">
            <div className="text-2xl font-bold">{time.days}</div>
            <div className="text-xs text-gray-200">Days</div>
          </div>
          <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-lg p-2 text-center">
            <div className="text-2xl font-bold">{time.hours}</div>
            <div className="text-xs text-gray-200">Hours</div>
          </div>
          <div className="bg-gradient-to-br from-pink-600 to-red-600 rounded-lg p-2 text-center">
            <div className="text-2xl font-bold">{time.minutes}</div>
            <div className="text-xs text-gray-200">Mins</div>
          </div>
          <div className="bg-gradient-to-br from-orange-600 to-yellow-600 rounded-lg p-2 text-center">
            <div className="text-2xl font-bold">{time.seconds}</div>
            <div className="text-xs text-gray-200">Secs</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 to-black border border-blue-500 border-opacity-30 rounded-2xl p-8 backdrop-blur-sm">
      <h2 className="text-3xl font-bold mb-2">Vesting Progress</h2>
      <p className="text-gray-400 mb-6">Track your token unlocks</p>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-3">
          <span className="text-gray-400 text-sm font-semibold">Overall Progress</span>
          <span className="text-white font-bold text-lg">{vestingInfo.progress}%</span>
        </div>
        <div className="w-full h-4 bg-gray-700 rounded-full overflow-hidden border border-gray-600">
          <div
            className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 transition-all duration-500"
            style={{ width: `${vestingInfo.progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Immediate (40%)</span>
          <span>Month 1 (40%)</span>
          <span>Month 2 (20%)</span>
        </div>
      </div>

      {/* Vesting Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-gradient-to-br from-purple-600 to-pink-600 bg-opacity-10 border border-purple-500 border-opacity-30 rounded-lg p-4">
          <p className="text-gray-400 text-sm mb-1">Total Vesting</p>
          <p className="font-bold text-2xl">{vestingInfo.total}</p>
          <p className="text-gray-300 text-sm">MACHINES</p>
        </div>

        <div className="bg-gradient-to-br from-green-600 to-emerald-600 bg-opacity-10 border border-green-500 border-opacity-30 rounded-lg p-4">
          <p className="text-gray-400 text-sm mb-1">Already Claimed</p>
          <p className="font-bold text-2xl text-green-400">{vestingInfo.claimed}</p>
          <p className="text-gray-300 text-sm">MACHINES</p>
        </div>
      </div>

      {/* Countdown Timers */}
      <div className="space-y-4 mb-8">
        <TimeDisplay time={timeLeft30d} label="First Release (40%) - Day 30" />
        <TimeDisplay time={timeLeft60d} label="Final Release (20%) - Day 60" />
      </div>

      {/* Claimable */}
      <div className="bg-gradient-to-br from-yellow-600 to-orange-600 bg-opacity-10 border border-yellow-500 border-opacity-30 rounded-lg p-4 mb-8">
        <p className="text-gray-400 text-sm mb-2">Available to Claim Now</p>
        <p className="text-3xl font-bold text-yellow-400">{vestingInfo.unlockedAmount}</p>
        <p className="text-gray-300 text-sm">MACHINES</p>
      </div>

      {/* Claim Button */}
      {parseInt(vestingInfo.unlockedAmount) > 0 && (
        <button
          onClick={onClaimVested}
          disabled={loading}
          className="w-full py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 hover:from-purple-600 hover:via-pink-600 hover:to-blue-600 disabled:opacity-50 rounded-lg font-bold text-lg transition-all shadow-lg hover:shadow-xl"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <span className="animate-spin mr-2">⏳</span>
              Processing...
            </span>
          ) : (
            `✨ Claim ${vestingInfo.unlockedAmount} MACHINES`
          )}
        </button>
      )}

      {parseInt(vestingInfo.unlockedAmount) === 0 && (
        <div className="w-full py-4 bg-gray-700 bg-opacity-30 rounded-lg font-bold text-lg text-center text-gray-400 border border-gray-600">
          ⏳ No tokens available to claim yet
        </div>
      )}
    </div>
  );
};

export default VestingProgress;
