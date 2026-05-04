'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Users, Award, TrendingUp, Star, Swords, Shield, Target } from 'lucide-react';

interface Trainer {
  id: string;
  username: string;
  email: string;
  avatar: string;
  level: number;
  xp: number;
  wins: number;
  losses: number;
  draws: number;
  badges: string[];
  rank: number;
  createdAt: string;
}

export default function TrainersPage() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchTrainers();
  }, []);

  const fetchTrainers = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/trainers');
      const data = await res.json();
      if (data.success) {
        setTrainers(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch trainers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTrainers = trainers.filter(t =>
    t.username.toLowerCase().includes(search.toLowerCase())
  );

  const getTotalBattles = (trainer: Trainer) => trainer.wins + trainer.losses + trainer.draws;
  const getWinRate = (trainer: Trainer) => {
    const total = getTotalBattles(trainer);
    return total > 0 ? ((trainer.wins / total) * 100).toFixed(1) : '0';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-pokemon-dark flex items-center justify-center">
        <div className="text-pokemon-blue text-xl animate-pulse">加载训练师数据中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pokemon-dark">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-pokemon-dark/80 backdrop-blur-md border-b border-pokemon-accent/20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/" className="p-2 hover:bg-pokemon-card rounded-lg transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-2xl font-bold">
            <span className="text-pokemon-blue">训练师</span>列表
          </h1>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search */}
        <div className="mb-8">
          <input
            type="text"
            placeholder="搜索训练师..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-3 bg-pokemon-card border border-pokemon-accent rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-pokemon-blue"
          />
        </div>

        {/* Trainers Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTrainers.map((trainer, index) => (
            <motion.div
              key={trainer.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-pokemon-card rounded-xl border border-pokemon-accent/30 overflow-hidden hover:border-pokemon-accent transition-all hover:scale-[1.02] group"
            >
              {/* Header */}
              <div className="relative p-4 bg-gradient-to-r from-pokemon-accent/30 to-pokemon-blue/20">
                <div className="absolute top-2 right-2 flex items-center gap-1 text-yellow-400">
                  <Star className="w-4 h-4" />
                  <span className="text-sm font-bold">Lv.{trainer.level}</span>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-pokemon-blue/50">
                    <img src={trainer.avatar} alt={trainer.username} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{trainer.username}</h3>
                    <p className="text-sm text-gray-400">排名 #{trainer.rank}</p>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="p-4">
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="text-center p-2 bg-pokemon-dark/50 rounded-lg">
                    <div className="flex items-center justify-center gap-1 text-pokemon-red mb-1">
                      <Swords className="w-4 h-4" />
                      <span className="text-sm">{trainer.wins}</span>
                    </div>
                    <div className="text-xs text-gray-500">胜场</div>
                  </div>
                  <div className="text-center p-2 bg-pokemon-dark/50 rounded-lg">
                    <div className="flex items-center justify-center gap-1 text-gray-400 mb-1">
                      <Shield className="w-4 h-4" />
                      <span className="text-sm">{trainer.losses}</span>
                    </div>
                    <div className="text-xs text-gray-500">败场</div>
                  </div>
                  <div className="text-center p-2 bg-pokemon-dark/50 rounded-lg">
                    <div className="flex items-center justify-center gap-1 text-green-400 mb-1">
                      <Target className="w-4 h-4" />
                      <span className="text-sm">{getWinRate(trainer)}%</span>
                    </div>
                    <div className="text-xs text-gray-500">胜率</div>
                  </div>
                </div>

                {/* Badges */}
                <div className="mb-4">
                  <div className="text-xs text-gray-500 mb-2">徽章收集</div>
                  <div className="flex flex-wrap gap-1">
                    {trainer.badges.map((badge, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-pokemon-blue/20 text-pokemon-blue text-xs rounded-md"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>

                {/* XP Progress */}
                <div>
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>XP</span>
                    <span>{trainer.xp.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-2 bg-pokemon-dark rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-pokemon-blue to-cyan-400 rounded-full"
                      style={{ width: `${Math.min((trainer.xp / 200000) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="px-4 pb-4">
                <button className="w-full py-2 bg-pokemon-accent/50 hover:bg-pokemon-accent rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  查看详情
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredTrainers.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-xl">没有找到训练师</p>
          </div>
        )}
      </div>
    </div>
  );
}
