'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Search, Filter, ArrowLeft, Heart, Shield, Zap, Swords } from 'lucide-react';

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
  abilities: string[];
  sprite: string;
  height: number;
  weight: number;
}

const typeColors: Record<string, string> = {
  fire: 'bg-red-500',
  water: 'bg-blue-500',
  grass: 'bg-green-500',
  electric: 'bg-yellow-500',
  poison: 'bg-purple-500',
  flying: 'bg-sky-400',
  ghost: 'bg-indigo-600',
  psychic: 'bg-pink-500',
  fighting: 'bg-orange-600',
  dragon: 'bg-violet-600',
};

const typeLabels: Record<string, string> = {
  fire: '火', water: '水', grass: '草', electric: '电',
  poison: '毒', flying: '飞行', ghost: '幽灵', psychic: '超能力',
  fighting: '格斗', dragon: '龙'
};

export default function PokedexPage() {
  const [pokemon, setPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('');

  useEffect(() => {
    fetchPokemon();
  }, []);

  const fetchPokemon = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/pokemon');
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

  const filteredPokemon = pokemon.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchType = !selectedType || p.types.includes(selectedType);
    return matchSearch && matchType;
  });

  const allTypes = [...new Set(pokemon.flatMap(p => p.types))];

  if (loading) {
    return (
      <div className="min-h-screen bg-pokemon-dark flex items-center justify-center">
        <div className="text-pokemon-yellow text-xl animate-pulse">加载宝可梦数据中...</div>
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
            <span className="text-pokemon-red">宝可梦</span>图鉴
          </h1>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Search & Filter */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索宝可梦..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-pokemon-card border border-pokemon-accent rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-pokemon-red"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-5 h-5 text-gray-400" />
            <button
              onClick={() => setSelectedType('')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                !selectedType ? 'bg-pokemon-red text-white' : 'bg-pokemon-card text-gray-400 hover:text-white'
              }`}
            >
              全部
            </button>
            {allTypes.map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(selectedType === type ? '' : type)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedType === type ? typeColors[type] + ' text-white' : 'bg-pokemon-card text-gray-400 hover:text-white'
                }`}
              >
                {typeLabels[type] || type}
              </button>
            ))}
          </div>
        </div>

        {/* Pokemon Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredPokemon.map((p, index) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="bg-pokemon-card rounded-xl border border-pokemon-accent/30 overflow-hidden hover:border-pokemon-accent transition-all hover:scale-[1.02] group"
            >
              {/* Sprite */}
              <div className="relative p-4 bg-gradient-to-b from-pokemon-accent/20 to-transparent">
                <div className="absolute top-2 right-2 text-gray-500 text-sm font-mono">
                  #{String(p.id).padStart(3, '0')}
                </div>
                <img
                  src={p.sprite}
                  alt={p.name}
                  className="w-24 h-24 mx-auto object-contain group-hover:scale-110 transition-transform"
                />
              </div>

              {/* Info */}
              <div className="p-4">
                <h3 className="font-bold text-lg mb-2">{p.name}</h3>
                <div className="flex gap-2 mb-3">
                  {p.types.map(type => (
                    <span
                      key={type}
                      className={`px-2 py-1 rounded text-xs font-medium text-white ${typeColors[type] || 'bg-gray-500'}`}
                    >
                      {typeLabels[type] || type}
                    </span>
                  ))}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                  <div className="flex items-center gap-1">
                    <Heart className="w-3 h-3 text-red-400" />
                    <span>HP: {p.stats.hp}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Swords className="w-3 h-3 text-orange-400" />
                    <span>攻击: {p.stats.attack}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Shield className="w-3 h-3 text-blue-400" />
                    <span>防御: {p.stats.defense}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="w-3 h-3 text-yellow-400" />
                    <span>速度: {p.stats.speed}</span>
                  </div>
                </div>

                {/* Total Stats */}
                <div className="mt-3 pt-3 border-t border-pokemon-accent/20">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">种族值</span>
                    <span className="text-sm font-bold text-pokemon-yellow">
                      {Object.values(p.stats).reduce((a, b) => a + b, 0)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredPokemon.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <p className="text-xl">没有找到匹配的宝可梦</p>
            <p className="mt-2">试试其他搜索条件</p>
          </div>
        )}
      </div>
    </div>
  );
}
