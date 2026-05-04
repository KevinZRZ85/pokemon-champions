'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Trophy, TrendingUp, Award, Flame, Swords } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  trainerId: string;
  username: string;
  avatar: string;
  wins: number;
  losses: number;
  draws: number;
  winRate: string;
  level: number;
  xp: number;
  badges: number;
  streak: number;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'rank' | 'wins' | 'winRate'>('rank');

  useEffect(() => {
    fetchLeaderboard();
  }, [sortBy]);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch(`http://localhost:3001/api/leaderboard?sortBy=${sortBy}`);
      const data = await res.json();
      if (data.success) {
        setLeaderboard(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
      case 2: return 'text-gray-300 bg-gray-300/10 border-gray-300/30';
      case 3: return 'text-amber-600 bg-amber-600/10 border-amber-600/30';
      default: return 'text-gray-500 bg-pokemon-card border-pokemon-accent/20';
    }
  };

  const getRankIcon = (rank: number) => {
    if (rank <= 3) {
      return <Trophy className="w-5 h-5" />;
    }
    return <span className="text-sm font-mono">#{rank}</span>;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-pokemon-dark flex items-center justify-center">
        <div className="text-pokemon-yellow text-xl animate-pulse">加载排行榜中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pokemon-dark">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-pokemon-dark/80 backdrop-blur-md border-b border-pokemon-accent/20">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-pokemon-card rounded-lg transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-2xl font-bold">
            <span className="text-pokemon-yellow">冠军</span>排行榜
          </h1>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Sort Options */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setSortBy('rank')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              sortBy === 'rank' ? 'bg-pokemon-yellow text-pokemon-dark' : 'bg-pokemon-card text-gray-400 hover:text-white'
            }`}
          >
            <Trophy className="w-4 h-4 inline mr-1" />
            排名
          </button>
          <button
            onClick={() => setSortBy('wins')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              sortBy === 'wins' ? 'bg-pokemon-red text-white' : 'bg-pokemon-card text-gray-400 hover:text-white'
            }`}
          >
            <Swords className="w-4 h-4 inline mr-1" />
            胜场
          </button>
          <button
            onClick={() => setSortBy('winRate')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              sortBy === 'winRate' ? 'bg-green-500 text-white' : 'bg-pokemon-card text-gray-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4 inline mr-1" />
            胜率
          </button>
        </div>

        {/* Top 3 Podium */}
        {leaderboard.length >= 3 && (
          <div className="flex justify-center items-end gap-4 mb-10">
            {/* 2nd Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-center"
            >
              <div className="w-20 h-20 rounded-full bg-gray-300/20 border-2 border-gray-300/50 mx-auto mb-2 overflow-hidden">
                <img src={leaderboard[1].avatar} alt={leaderboard[1].username} className="w-full h-full object-cover" />
              </div>
              <div className="text-gray-300 font-bold">{leaderboard[1].username}</div>
              <div className="text-gray-400 text-sm">{leaderboard[1].wins} 胜</div>
              <div className="mt-2 w-24 h-24 bg-gray-300/20 rounded-t-lg flex items-center justify-center">
                <span className="text-3xl font-bold text-gray-300">2</span>
              </div>
            </motion.div>

            {/* 1st Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0 }}
              className="text-center"
            >
              <div className="w-24 h-24 rounded-full bg-yellow-400/20 border-2 border-yellow-400/50 mx-auto mb-2 overflow-hidden animate-pulse-glow">
                <img src={leaderboard[0].avatar} alt={leaderboard[0].username} className="w-full h-full object-cover" />
              </div>
              <div className="text-yellow-400 font-bold text-lg">{leaderboard[0].username}</div>
              <div className="text-gray-400 text-sm">{leaderboard[0].wins} 胜</div>
              <div className="mt-2 w-28 h-32 bg-yellow-400/20 rounded-t-lg flex items-center justify-center">
                <span className="text-4xl font-bold text-yellow-400">1</span>
              </div>
            </motion.div>

            {/* 3rd Place */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center"
            >
              <div className="w-20 h-20 rounded-full bg-amber-600/20 border-2 border-amber-600/50 mx-auto mb-2 overflow-hidden">
                <img src={leaderboard[2].avatar} alt={leaderboard[2].username} className="w-full h-full object-cover" />
              </div>
              <div className="text-amber-600 font-bold">{leaderboard[2].username}</div>
              <div className="text-gray-400 text-sm">{leaderboard[2].wins} 胜</div>
              <div className="mt-2 w-24 h-16 bg-amber-600/20 rounded-t-lg flex items-center justify-center">
                <span className="text-3xl font-bold text-amber-600">3</span>
              </div>
            </motion.div>
          </div>
        )}

        {/* Full List */}
        <div className="space-y-3">
          {leaderboard.map((entry, index) => (
            <motion.div
              key={entry.trainerId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-center gap-4 p-4 rounded-xl border ${getRankColor(entry.rank)}`}
            >
              {/* Rank */}
              <div className="flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center">
                {getRankIcon(entry.rank)}
              </div>

              {/* Avatar */}
              <div className="flex-shrink-0 w-12 h-12 rounded-full overflow-hidden bg-pokemon-dark">
                <img src={entry.avatar} alt={entry.username} className="w-full h-full object-cover" />
              </div>

              {/* Info */}
              <div className="flex-grow min-w-0">
                <div className="font-bold truncate">{entry.username}</div>
                <div className="flex items-center gap-3 text-sm text-gray-400">
                  <span>等级 {entry.level}</span>
                  <span className="flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    {entry.badges} 徽章
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="flex-shrink-0 text-right">
                <div className="flex items-center gap-1 text-sm">
                  <Swords className="w-4 h-4 text-pokemon-red" />
                  <span className="font-bold">{entry.wins}</span>
                  <span className="text-gray-500">胜</span>
                </div>
                <div className="text-xs text-gray-500">
                  胜率 {entry.winRate}
                </div>
              </div>

              {/* Streak */}
              {entry.streak > 0 && (
                <div className="flex-shrink-0 flex items-center gap-1 text-orange-400">
                  <Flame className="w-4 h-4" />
                  <span className="text-sm font-bold">{entry.streak}</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
