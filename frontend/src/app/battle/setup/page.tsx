'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Swords, Crosshair, ChevronRight, Sparkles } from 'lucide-react';

interface Pokemon {
  id: number;
  name: string;
  types: string[];
  stats: {
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
  };
  sprite: string;
}

export default function BattleSetupPage() {
  const router = useRouter();
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [selectedTeam, setSelectedTeam] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchPokemon();
  }, []);

  const fetchPokemon = async () => {
    try {
      const res = await fetch('https://pokemon-champions-api.zhengrongze85.workers.dev/api/pokemon?limit=151');
      const data = await res.json();
      if (data.success) {
        setPokemon(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch pokemon:', error);
    } finally {
      setLoading(false);
    }
  };

  const togglePokemon = (id: number) => {
    if (selectedTeam.includes(id)) {
      setSelectedTeam(prev => prev.filter(p => p !== id));
    } else if (selectedTeam.length < 6) {
      setSelectedTeam(prev => [...prev, id]);
    }
  };

  const createBattle = async () => {
    if (selectedTeam.length < 1) return;
    
    setCreating(true);
    try {
      // Random opponent team
      const opponentTeam = [3, 6, 9, 25, 65, 94].slice(0, Math.max(1, selectedTeam.length));
      
      const res = await fetch('https://pokemon-champions-api.zhengrongze85.workers.dev/api/battles/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player1: 'player1',
          player2: 'cpu',
          player1Team: selectedTeam,
          player2Team: opponentTeam
        })
      });
      
      const data = await res.json();
      if (data.success) {
        router.push(`/battle/${data.data.id}`);
      }
    } catch (error) {
      console.error('Failed to create battle:', error);
    } finally {
      setCreating(false);
    }
  };

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      fire: 'bg-red-500', water: 'bg-blue-500', grass: 'bg-green-500',
      electric: 'bg-yellow-400', psychic: 'bg-purple-500', ice: 'bg-cyan-400',
      dragon: 'bg-indigo-600', dark: 'bg-gray-700', fairy: 'bg-pink-400',
      normal: 'bg-gray-400', fighting: 'bg-orange-600', flying: 'bg-sky-400',
      poison: 'bg-purple-600', ground: 'bg-amber-600', rock: 'bg-stone-500',
      bug: 'bg-lime-500', ghost: 'bg-violet-600', steel: 'bg-slate-400'
    };
    return colors[type] || 'bg-gray-400';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-pokemon-dark flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-pokemon-yellow border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading Pokemon...</p>
        </div>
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
            <span className="text-pokemon-red">组建</span>队伍
          </h1>
          <div className="ml-auto text-sm text-gray-400">
            已选择 {selectedTeam.length}/6
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Selected Team */}
        {selectedTeam.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 bg-pokemon-card rounded-xl border border-pokemon-accent/30"
          >
            <h3 className="text-sm font-bold text-gray-400 mb-3">你的队伍</h3>
            <div className="flex gap-3 flex-wrap">
              {selectedTeam.map(id => {
                const p = pokemon.find(pk => pk.id === id);
                if (!p) return null;
                return (
                  <button
                    key={id}
                    onClick={() => togglePokemon(id)}
                    className="flex items-center gap-2 px-3 py-2 bg-pokemon-dark rounded-lg hover:bg-red-900/30 transition"
                  >
                    <img src={p.sprite} alt={p.name} className="w-8 h-8" />
                    <span className="text-sm font-bold">{p.name}</span>
                    <span className="text-red-400 text-xs">✕</span>
                  </button>
                );
              })}
            </div>
            <button
              onClick={createBattle}
              disabled={creating || selectedTeam.length === 0}
              className="mt-4 w-full py-3 bg-gradient-to-r from-pokemon-red to-orange-500 text-white font-bold rounded-xl hover:from-red-600 hover:to-orange-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Swords className="w-5 h-5" />
              {creating ? 'Creating Battle...' : 'START BATTLE!'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}

        {/* Pokemon Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {pokemon.map((p, index) => {
            const isSelected = selectedTeam.includes(p.id);
            const isFull = selectedTeam.length >= 6 && !isSelected;
            
            return (
              <motion.button
                key={p.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.01 }}
                onClick={() => !isFull && togglePokemon(p.id)}
                disabled={isFull}
                className={`p-3 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-pokemon-yellow/20 border-pokemon-yellow'
                    : isFull
                    ? 'bg-pokemon-card/50 border-pokemon-accent/10 opacity-50'
                    : 'bg-pokemon-card border-pokemon-accent/20 hover:border-pokemon-accent/50 hover:scale-105'
                }`}
              >
                <div className="relative">
                  <img src={p.sprite} alt={p.name} className="w-20 h-20 mx-auto" />
                  {isSelected && (
                    <div className="absolute -top-1 -right-1 w-6 h-6 bg-pokemon-yellow rounded-full flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-slate-900" />
                    </div>
                  )}
                </div>
                <p className="text-center font-bold text-sm mt-1">#{String(p.id).padStart(3, '0')}</p>
                <p className="text-center text-xs text-gray-400 capitalize">{p.name}</p>
                <div className="flex gap-1 justify-center mt-1">
                  {p.types.map(t => (
                    <span key={t} className={`${getTypeColor(t)} text-white text-[10px] px-1.5 py-0.5 rounded-full capitalize`}>
                      {t}
                    </span>
                  ))}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
