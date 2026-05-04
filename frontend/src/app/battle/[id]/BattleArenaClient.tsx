'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Swords, Zap, ArrowLeft, Sparkles, Flame, Droplets, Leaf, Wind, Mountain, Brain, Skull, Crosshair } from 'lucide-react';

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

interface BattleTurn {
  turn: number;
  player1Pokemon: number;
  player2Pokemon: number;
  player1Move: string;
  player2Move: string;
  player1Damage: number;
  player2Damage: number;
  log: string;
  player1Hp: number;
  player2Hp: number;
}

interface Battle {
  id: string;
  player1: string;
  player2: string;
  player1Team: number[];
  player2Team: number[];
  winner: string | null;
  status: 'active' | 'completed';
  turns: BattleTurn[];
  createdAt: string;
}

const MOVE_ICONS: Record<string, any> = {
  'Flamethrower': Flame,
  'Ember': Flame,
  'Water Gun': Droplets,
  'Hydro Pump': Droplets,
  'Thunderbolt': Zap,
  'Thunder Shock': Zap,
  'Vine Whip': Leaf,
  'Razor Leaf': Leaf,
  'Solar Beam': Leaf,
  'Ice Beam': Wind,
  'Blizzard': Wind,
  'Psychic': Brain,
  'Earthquake': Mountain,
  'Shadow Ball': Skull,
  'Tackle': Crosshair,
};

export default function BattleArenaClient() {
  const params = useParams();
  const router = useRouter();
  const battleId = params?.id as string || '';

  const [battle, setBattle] = useState<Battle | null>(null);
  const [pokemonDetails, setPokemonDetails] = useState<Map<number, Pokemon>>(new Map());
  const [loading, setLoading] = useState(true);
  const [selectedMove, setSelectedMove] = useState('');
  const [turnInProgress, setTurnInProgress] = useState(false);
  const [animation, setAnimation] = useState<string | null>(null);
  const [showDamage, setShowDamage] = useState<{p1: number, p2: number} | null>(null);
  const [lastTurn, setLastTurn] = useState<BattleTurn | null>(null);

  const moves = ['Tackle', 'Ember', 'Water Gun', 'Thunderbolt', 'Vine Whip', 'Ice Beam', 'Psychic', 'Earthquake'];

  const fetchBattle = useCallback(async () => {
    if (!battleId) return;
    try {
      const res = await fetch(`https://pokemon-champions-api.zhengrongze85.workers.dev/api/battles/${battleId}`);
      const data = await res.json();
      if (data.success) {
        setBattle(data.data);

        const allIds = [...data.data.player1Team, ...data.data.player2Team];
        const uniqueIds = [...new Set(allIds)];
        const details = new Map(pokemonDetails);

        for (const id of uniqueIds) {
          if (!details.has(id)) {
            try {
              const pRes = await fetch(`https://pokemon-champions-api.zhengrongze85.workers.dev/api/pokemon/${id}`);
              const pData = await pRes.json();
              if (pData.success) {
                details.set(id, pData.data);
              }
            } catch (e) {
              console.error('Failed to fetch pokemon', id);
            }
          }
        }
        setPokemonDetails(details);
      }
    } catch (err) {
      console.error('Failed to fetch battle', err);
    } finally {
      setLoading(false);
    }
  }, [battleId]);

  useEffect(() => {
    fetchBattle();
    const interval = setInterval(fetchBattle, 3000);
    return () => clearInterval(interval);
  }, [fetchBattle]);

  const executeTurn = async () => {
    if (!battle || turnInProgress || battle.status !== 'active') return;

    setTurnInProgress(true);
    setAnimation('attack');

    try {
      const p1Current = battle.player1Team[0];
      const p2Current = battle.player2Team[0];

      const res = await fetch(`https://pokemon-champions-api.zhengrongze85.workers.dev/api/battles/${battleId}/turn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player1PokemonId: p1Current,
          player2PokemonId: p2Current,
          player1Move: selectedMove || 'Tackle',
          player2Move: 'Tackle'
        })
      });

      const data = await res.json();
      if (data.success) {
        const turn = data.data.turn;
        setShowDamage({ p1: turn.player2Damage, p2: turn.player1Damage });
        setTimeout(() => setShowDamage(null), 1500);

        setLastTurn(turn);
        setBattle(prev => {
          if (!prev) return null;
          return {
            ...prev,
            turns: [...prev.turns, turn],
            status: data.data.battleStatus,
            winner: data.data.winner
          };
        });

        if (data.data.p1Effectiveness > 1) {
          setAnimation('super-effective');
        } else if (data.data.p1Effectiveness < 1) {
          setAnimation('not-effective');
        } else {
          setAnimation('hit');
        }
        setTimeout(() => setAnimation(null), 2000);
      }
    } catch (err) {
      console.error('Turn failed', err);
    } finally {
      setTurnInProgress(false);
      setSelectedMove('');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading Battle...</p>
        </div>
      </div>
    );
  }

  if (!battle) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-lg mb-4">Battle not found</p>
          <button onClick={() => router.push('/')} className="px-6 py-2 bg-yellow-500 text-slate-900 rounded-lg font-bold">
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const p1Pokemon = pokemonDetails.get(battle.player1Team[0]);
  const p2Pokemon = pokemonDetails.get(battle.player2Team[0]);
  const currentTurn = battle.turns[battle.turns.length - 1];
  const p1Hp = currentTurn ? currentTurn.player1Hp : p1Pokemon?.stats.hp || 100;
  const p2Hp = currentTurn ? currentTurn.player2Hp : p2Pokemon?.stats.hp || 100;
  const p1MaxHp = p1Pokemon?.stats.hp || 100;
  const p2MaxHp = p2Pokemon?.stats.hp || 100;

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

  const getHpColor = (hp: number, max: number) => {
    const ratio = hp / max;
    if (ratio > 0.5) return 'bg-green-500';
    if (ratio > 0.25) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="bg-slate-900/80 backdrop-blur border-b border-slate-700 p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button onClick={() => router.push('/')} className="flex items-center gap-2 text-slate-400 hover:text-white transition">
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <div className="flex items-center gap-3">
            <Swords className="text-yellow-400" size={24} />
            <h1 className="text-xl font-bold text-white">Battle Arena</h1>
          </div>
          <div className="text-slate-400 text-sm">
            Turn {battle.turns.length + 1}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        {/* Battle Field */}
        <div className="relative bg-gradient-to-b from-sky-400/20 to-green-400/20 rounded-2xl p-8 mb-6 min-h-[450px] flex flex-col justify-between overflow-hidden">
          {/* Animation overlays */}
          <AnimatePresence>
            {animation && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.5 }}
                className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
              >
                {animation === 'super-effective' && (
                  <div className="text-5xl font-black text-yellow-300 drop-shadow-lg" style={{ textShadow: '0 0 20px rgba(250, 204, 21, 0.8)' }}>
                    SUPER EFFECTIVE!
                  </div>
                )}
                {animation === 'not-effective' && (
                  <div className="text-4xl font-bold text-gray-400">
                    Not very effective...
                  </div>
                )}
                {animation === 'hit' && (
                  <div className="text-4xl font-bold text-white" style={{ textShadow: '0 0 10px rgba(255,255,255,0.5)' }}>
                    POW!
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Damage numbers */}
          <AnimatePresence>
            {showDamage && (
              <>
                <motion.div
                  initial={{ opacity: 1, y: 0 }}
                  animate={{ opacity: 0, y: -50 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5 }}
                  className="absolute bottom-32 left-48 z-10 text-3xl font-black text-red-500"
                  style={{ textShadow: '0 0 10px rgba(239, 68, 68, 0.8)' }}
                >
                  -{showDamage.p1}
                </motion.div>
                <motion.div
                  initial={{ opacity: 1, y: 0 }}
                  animate={{ opacity: 0, y: -50 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5 }}
                  className="absolute top-32 right-48 z-10 text-3xl font-black text-red-500"
                  style={{ textShadow: '0 0 10px rgba(239, 68, 68, 0.8)' }}
                >
                  -{showDamage.p2}
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Player 2 (Top - CPU) */}
          <div className="flex justify-end items-start gap-4 z-10">
            <div className="text-right">
              <div className="bg-slate-800/90 rounded-xl p-3 mb-2 inline-block border border-slate-600">
                <div className="flex items-center gap-2 mb-1 justify-end">
                  <span className="text-xs text-slate-400">CPU</span>
                  <p className="text-white font-bold">{p2Pokemon?.name || 'Unknown'}</p>
                </div>
                <div className="flex gap-1 mb-2 justify-end">
                  {p2Pokemon?.types.map(t => (
                    <span key={t} className={`${getTypeColor(t)} text-white text-xs px-2 py-0.5 rounded-full capitalize`}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className="w-56 h-4 bg-slate-700 rounded-full overflow-hidden border border-slate-600">
                  <motion.div
                    className={`h-full ${getHpColor(p2Hp, p2MaxHp)}`}
                    initial={{ width: `${((currentTurn?.player2Hp || p2MaxHp) / p2MaxHp) * 100}%` }}
                    animate={{ width: `${(p2Hp / p2MaxHp) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <p className="text-slate-400 text-xs mt-1">{p2Hp}/{p2MaxHp} HP</p>
              </div>
            </div>
            <motion.div
              animate={animation === 'attack' ? { x: [0, -30, 0], rotate: [0, -10, 0] } : {}}
              transition={{ duration: 0.3 }}
              className="w-36 h-36 bg-slate-700/50 rounded-xl flex items-center justify-center border border-slate-600"
            >
              {p2Pokemon && (
                <img
                  src={p2Pokemon.sprite}
                  alt={p2Pokemon.name}
                  className="w-32 h-32 object-contain"
                />
              )}
            </motion.div>
          </div>

          {/* VS */}
          <div className="flex justify-center my-2 z-10">
            <div className="bg-yellow-500 text-slate-900 w-16 h-16 rounded-full flex items-center justify-center font-black text-2xl border-4 border-yellow-300 shadow-lg">
              VS
            </div>
          </div>

          {/* Player 1 (Bottom - You) */}
          <div className="flex items-end gap-4 z-10">
            <motion.div
              animate={animation === 'attack' ? { x: [0, 30, 0], rotate: [0, 10, 0] } : {}}
              transition={{ duration: 0.3 }}
              className="w-36 h-36 bg-slate-700/50 rounded-xl flex items-center justify-center border border-slate-600"
            >
              {p1Pokemon && (
                <img
                  src={p1Pokemon.sprite}
                  alt={p1Pokemon.name}
                  className="w-32 h-32 object-contain"
                />
              )}
            </motion.div>
            <div>
              <div className="bg-slate-800/90 rounded-xl p-3 mb-2 border border-slate-600">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-white font-bold">{p1Pokemon?.name || 'Unknown'}</p>
                  <span className="text-xs text-yellow-400">You</span>
                </div>
                <div className="flex gap-1 mb-2">
                  {p1Pokemon?.types.map(t => (
                    <span key={t} className={`${getTypeColor(t)} text-white text-xs px-2 py-0.5 rounded-full capitalize`}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className="w-56 h-4 bg-slate-700 rounded-full overflow-hidden border border-slate-600">
                  <motion.div
                    className={`h-full ${getHpColor(p1Hp, p1MaxHp)}`}
                    initial={{ width: `${((currentTurn?.player1Hp || p1MaxHp) / p1MaxHp) * 100}%` }}
                    animate={{ width: `${(p1Hp / p1MaxHp) * 100}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <p className="text-slate-400 text-xs mt-1">{p1Hp}/{p1MaxHp} HP</p>
              </div>
            </div>
          </div>
        </div>

        {/* Battle Controls */}
        {battle.status === 'active' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800 rounded-xl p-6 border border-slate-700"
          >
            <h3 className="text-white font-bold mb-4 flex items-center gap-2">
              <Zap className="text-yellow-400" size={20} />
              Choose Your Move
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {moves.map(move => {
                const Icon = MOVE_ICONS[move] || Crosshair;
                return (
                  <button
                    key={move}
                    onClick={() => setSelectedMove(move)}
                    disabled={turnInProgress}
                    className={`p-4 rounded-xl font-bold transition flex items-center gap-2 ${
                      selectedMove === move
                        ? 'bg-yellow-500 text-slate-900 shadow-lg shadow-yellow-500/30'
                        : 'bg-slate-700 text-white hover:bg-slate-600'
                    } ${turnInProgress ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <Icon size={18} />
                    {move}
                  </button>
                );
              })}
            </div>

            <button
              onClick={executeTurn}
              disabled={turnInProgress || !selectedMove}
              className="w-full py-4 bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold text-lg rounded-xl hover:from-red-600 hover:to-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-red-500/30"
            >
              <Swords size={24} />
              {turnInProgress ? 'Attacking...' : 'ATTACK!'}
            </button>
          </motion.div>
        )}

        {/* Battle Result */}
        {battle.status === 'completed' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50 rounded-xl p-8 text-center"
          >
            <Sparkles className="text-yellow-400 mx-auto mb-3" size={48} />
            <h2 className="text-3xl font-black text-white mb-2">
              {battle.winner === 'draw' ? "It's a Draw!" : battle.winner === 'player1' ? 'You Win!' : 'You Lose!'}
            </h2>
            <p className="text-slate-400 mb-6">
              Battle ended in {battle.turns.length} turns
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => router.push('/battle/setup')}
                className="px-8 py-3 bg-yellow-500 text-slate-900 font-bold rounded-xl hover:bg-yellow-400 transition"
              >
                New Battle
              </button>
              <button
                onClick={() => router.push('/')}
                className="px-8 py-3 bg-slate-700 text-white font-bold rounded-xl hover:bg-slate-600 transition"
              >
                Home
              </button>
            </div>
          </motion.div>
        )}

        {/* Battle Log */}
        <div className="mt-6 bg-slate-800 rounded-xl p-6 border border-slate-700">
          <h3 className="text-white font-bold mb-4">Battle Log</h3>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {battle.turns.length === 0 && (
              <p className="text-slate-500 italic">Battle started! Choose your move...</p>
            )}
            {battle.turns.map((turn, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-slate-700/50 rounded-lg p-3 border border-slate-600/50"
              >
                <p className="text-slate-300 text-sm">
                  <span className="text-yellow-400 font-bold">Turn {turn.turn}:</span>{' '}
                  {turn.log}
                </p>
                <div className="flex gap-4 mt-1 text-xs text-slate-500">
                  <span className="text-green-400">Damage dealt: {turn.player1Damage}</span>
                  <span className="text-red-400">Damage taken: {turn.player2Damage}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
