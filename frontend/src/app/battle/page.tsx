'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowLeft, Swords, Clock, Shield, Zap, Crosshair } from 'lucide-react';

interface Battle {
  id: string;
  player1: string;
  player2: string;
  winner: string | null;
  status: 'pending' | 'active' | 'completed';
  turns: any[];
  createdAt: string;
}

interface Trainer {
  id: string;
  username: string;
  avatar: string;
  level: number;
}

export default function BattlePage() {
  const [battles, setBattles] = useState<Battle[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBattles();
    fetchTrainers();
  }, []);

  const fetchBattles = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/battles');
      const data = await res.json();
      if (data.success) {
        setBattles(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch battles:', error);
    }
  };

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-400 bg-green-400/10 border-green-400/30';
      case 'completed': return 'text-gray-400 bg-gray-400/10 border-gray-400/30';
      case 'pending': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
      default: return 'text-gray-500 bg-pokemon-card border-pokemon-accent/20';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return '进行中';
      case 'completed': return '已结束';
      case 'pending': return '等待中';
      default: return status;
    }
  };

  const getTrainerName = (id: string) => {
    const trainer = trainers.find(t => t.id === id);
    return trainer?.username || `训练师 #${id}`;
  };

  const getTrainerAvatar = (id: string) => {
    const trainer = trainers.find(t => t.id === id);
    return trainer?.avatar || '';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-pokemon-dark flex items-center justify-center">
        <div className="text-pokemon-red text-xl animate-pulse">加载对战数据中...</div>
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
            <span className="text-pokemon-red">对战</span>中心
          </h1>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Quick Battle */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-6 bg-gradient-to-r from-pokemon-red/20 to-orange-500/20 rounded-xl border border-pokemon-red/30"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold mb-2">快速对战</h2>
              <p className="text-gray-400">立即匹配一位训练师开始对战！</p>
            </div>
            <button className="px-6 py-3 bg-pokemon-red hover:bg-red-600 rounded-xl font-bold text-white transition-colors flex items-center gap-2">
              <Crosshair className="w-5 h-5" />
              开始匹配
            </button>
          </div>
        </motion.div>

        {/* Active Battles */}
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            进行中的对战
          </h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            {battles.filter(b => b.status === 'active').map((battle, index) => (
              <motion.div
                key={battle.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-pokemon-card rounded-xl border border-pokemon-accent/30"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(battle.status)}`}>
                    {getStatusLabel(battle.status)}
                  </span>
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(battle.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  {/* Player 1 */}
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-pokemon-dark mx-auto mb-2">
                      <img src={getTrainerAvatar(battle.player1)} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="font-bold">{getTrainerName(battle.player1)}</div>
                  </div>

                  {/* VS */}
                  <div className="text-center">
                    <div className="text-2xl font-bold text-pokemon-red">VS</div>
                    <div className="text-xs text-gray-500 mt-1">回合 {battle.turns.length}</div>
                  </div>

                  {/* Player 2 */}
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-pokemon-dark mx-auto mb-2">
                      <img src={getTrainerAvatar(battle.player2)} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="font-bold">{getTrainerName(battle.player2)}</div>
                  </div>
                </div>

                <button className="w-full mt-4 py-2 bg-pokemon-accent/50 hover:bg-pokemon-accent rounded-lg text-sm font-medium transition-colors">
                  观战
                </button>
              </motion.div>
            ))}

            {battles.filter(b => b.status === 'active').length === 0 && (
              <div className="col-span-2 text-center py-8 text-gray-500">
                <Shield className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>暂无进行中的对战</p>
              </div>
            )}
          </div>
        </div>

        {/* Battle History */}
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Swords className="w-5 h-5 text-pokemon-red" />
            对战记录
          </h2>
          
          <div className="space-y-3">
            {battles.filter(b => b.status === 'completed').map((battle, index) => (
              <motion.div
                key={battle.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-4 p-4 bg-pokemon-card rounded-xl border border-pokemon-accent/20"
              >
                <div className={`px-3 py-1 rounded-lg text-xs font-medium border ${getStatusColor(battle.status)}`}>
                  {getStatusLabel(battle.status)}
                </div>

                <div className="flex items-center gap-3 flex-grow">
                  <span className={`font-bold ${battle.winner === battle.player1 ? 'text-yellow-400' : ''}`}>
                    {getTrainerName(battle.player1)}
                  </span>
                  <span className="text-gray-500">vs</span>
                  <span className={`font-bold ${battle.winner === battle.player2 ? 'text-yellow-400' : ''}`}>
                    {getTrainerName(battle.player2)}
                  </span>
                </div>

                <div className="text-sm text-gray-500">
                  {battle.turns.length} 回合
                </div>

                <div className="text-sm text-yellow-400 font-medium">
                  胜者: {getTrainerName(battle.winner || '')}
                </div>
              </motion.div>
            ))}

            {battles.filter(b => b.status === 'completed').length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <p>暂无对战记录</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
