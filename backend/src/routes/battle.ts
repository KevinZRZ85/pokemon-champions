import { Router } from 'express';
import { Battle, BattleTurn, Pokemon } from '../types';
import pokemonData from '../data/pokemon_gen1.json';

const router = Router();
const pokemonDB: Pokemon[] = pokemonData as Pokemon[];

// Mock battles data
const battlesDB: Battle[] = [
  {
    id: 'battle-1',
    player1: '1',
    player2: '2',
    player1Team: [25, 6, 130],
    player2Team: [121, 9, 94],
    winner: '1',
    status: 'completed',
    turns: [
      {
        turn: 1,
        player1Pokemon: 25,
        player2Pokemon: 121,
        player1Move: 'Thunderbolt',
        player2Move: 'Psychic',
        player1Damage: 85,
        player2Damage: 40,
        log: 'Pikachu used Thunderbolt! It\'s super effective! Starmie took 85 damage.',
        player1Hp: 100,
        player2Hp: 15
      },
      {
        turn: 2,
        player1Pokemon: 25,
        player2Pokemon: 121,
        player1Move: 'Quick Attack',
        player2Move: 'Recover',
        player1Damage: 25,
        player2Damage: 0,
        log: 'Pikachu used Quick Attack! Starmie fainted!',
        player1Hp: 100,
        player2Hp: 0
      }
    ],
    createdAt: new Date('2026-05-01'),
    completedAt: new Date('2026-05-01')
  }
];

// Calculate damage
function calculateDamage(
  attacker: Pokemon,
  defender: Pokemon,
  moveType: string,
  power: number
): { damage: number; effectiveness: number; isCritical: boolean } {
  const level = 50;
  const attack = attacker.stats.attack;
  const defense = defender.stats.defense;
  
  // STAB (Same Type Attack Bonus)
  const stab = attacker.types.includes(moveType) ? 1.5 : 1;
  
  // Type effectiveness
  let effectiveness = 1;
  defender.types.forEach(defType => {
    const chart: Record<string, Record<string, number>> = {
      normal: { rock: 0.5, ghost: 0, steel: 0.5 },
      fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
      water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
      electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
      grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
      ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
      fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
      poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
      ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
      flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
      psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
      bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
      rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
      ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
      dragon: { dragon: 2, steel: 0.5, fairy: 0 },
      dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
      steel: { fire: 0.5, water: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
      fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 }
    };
    
    const eff = chart[moveType]?.[defType];
    if (eff !== undefined) effectiveness *= eff;
  });
  
  // Critical hit (6.25% chance)
  const isCritical = Math.random() < 0.0625;
  const criticalMultiplier = isCritical ? 1.5 : 1;
  
  // Damage formula (simplified)
  const baseDamage = (((2 * level / 5 + 2) * power * (attack / defense)) / 50 + 2);
  const randomFactor = 0.85 + Math.random() * 0.15;
  const damage = Math.floor(baseDamage * stab * effectiveness * criticalMultiplier * randomFactor);
  
  return { damage: Math.max(1, damage), effectiveness, isCritical };
}

// Get all battles
router.get('/', (req, res) => {
  const { status, player } = req.query;
  let result = [...battlesDB];

  if (status && typeof status === 'string') {
    result = result.filter(b => b.status === status);
  }

  if (player && typeof player === 'string') {
    result = result.filter(b => b.player1 === player || b.player2 === player);
  }

  res.json({ success: true, data: result, count: result.length });
});

// Get battle by ID
router.get('/:id', (req, res) => {
  const battle = battlesDB.find(b => b.id === req.params.id);

  if (!battle) {
    return res.status(404).json({ success: false, message: 'Battle not found' });
  }

  res.json({ success: true, data: battle });
});

// Create new battle
router.post('/create', (req, res) => {
  const { player1, player2, player1Team, player2Team } = req.body;

  if (!player1 || !player2 || !player1Team || !player2Team) {
    return res.status(400).json({ 
      success: false, 
      message: 'Need player1, player2, and both teams' 
    });
  }

  const newBattle: Battle = {
    id: `battle-${Date.now()}`,
    player1,
    player2,
    player1Team,
    player2Team,
    winner: null,
    status: 'active',
    turns: [],
    createdAt: new Date(),
    completedAt: null
  };

  battlesDB.push(newBattle);
  res.status(201).json({ success: true, data: newBattle });
});

// Execute battle turn
router.post('/:id/turn', (req, res) => {
  const battle = battlesDB.find(b => b.id === req.params.id);
  
  if (!battle) {
    return res.status(404).json({ success: false, message: 'Battle not found' });
  }

  if (battle.status !== 'active') {
    return res.status(400).json({ success: false, message: 'Battle is not active' });
  }

  const { player1Move, player2Move, player1PokemonId, player2PokemonId } = req.body;

  const p1Pokemon = pokemonDB.find(p => p.id === player1PokemonId);
  const p2Pokemon = pokemonDB.find(p => p.id === player2PokemonId);

  if (!p1Pokemon || !p2Pokemon) {
    return res.status(400).json({ success: false, message: 'Invalid Pokemon' });
  }

  // Determine move types (simplified - use Pokemon's first type)
  const p1MoveType = p1Pokemon.types[0];
  const p2MoveType = p2Pokemon.types[0];

  // Calculate damage
  const p1Result = calculateDamage(p1Pokemon, p2Pokemon, p1MoveType, 80);
  const p2Result = calculateDamage(p2Pokemon, p1Pokemon, p2MoveType, 80);

  // Get current HP from previous turn or full HP
  const prevTurn = battle.turns[battle.turns.length - 1];
  let p1Hp = prevTurn ? prevTurn.player1Hp : 100;
  let p2Hp = prevTurn ? prevTurn.player2Hp : 100;

  // Apply damage
  p1Hp = Math.max(0, p1Hp - p2Result.damage);
  p2Hp = Math.max(0, p2Hp - p1Result.damage);

  // Generate log
  let log = `${p1Pokemon.name} used ${player1Move || 'Attack'}! `;
  if (p1Result.isCritical) log += 'Critical hit! ';
  if (p1Result.effectiveness > 1) log += 'It\'s super effective! ';
  if (p1Result.effectiveness < 1 && p1Result.effectiveness > 0) log += 'It\'s not very effective... ';
  if (p1Result.effectiveness === 0) log += 'It had no effect... ';

  // Check if battle ended
  let winner = null;
  let battleStatus = 'active';
  
  if (p1Hp <= 0 && p2Hp <= 0) {
    winner = 'draw';
    battleStatus = 'completed';
    log += ' Both Pokemon fainted! It\'s a draw!';
  } else if (p2Hp <= 0) {
    winner = battle.player1;
    battleStatus = 'completed';
    log += ` ${p2Pokemon.name} fainted! ${p1Pokemon.name} wins!`;
  } else if (p1Hp <= 0) {
    winner = battle.player2;
    battleStatus = 'completed';
    log += ` ${p1Pokemon.name} fainted! ${p2Pokemon.name} wins!`;
  }

  const turn: BattleTurn = {
    turn: battle.turns.length + 1,
    player1Pokemon: player1PokemonId,
    player2Pokemon: player2PokemonId,
    player1Move: player1Move || 'Tackle',
    player2Move: player2Move || 'Tackle',
    player1Damage: p1Result.damage,
    player2Damage: p2Result.damage,
    log,
    player1Hp: p1Hp,
    player2Hp: p2Hp
  };

  battle.turns.push(turn);
  
  if (battleStatus === 'completed') {
    battle.status = 'completed';
    battle.winner = winner;
    battle.completedAt = new Date();
  }

  res.json({
    success: true,
    data: {
      turn,
      battleStatus,
      winner,
      p1Effectiveness: p1Result.effectiveness,
      p2Effectiveness: p2Result.effectiveness
    }
  });
});

// Get battle result
router.get('/:id/result', (req, res) => {
  const battle = battlesDB.find(b => b.id === req.params.id);
  
  if (!battle) {
    return res.status(404).json({ success: false, message: 'Battle not found' });
  }

  if (battle.status !== 'completed') {
    return res.status(400).json({ success: false, message: 'Battle not completed yet' });
  }

  const totalTurns = battle.turns.length;
  const totalDamage1 = battle.turns.reduce((sum, t) => sum + t.player1Damage, 0);
  const totalDamage2 = battle.turns.reduce((sum, t) => sum + t.player2Damage, 0);

  res.json({
    success: true,
    data: {
      winner: battle.winner,
      totalTurns,
      totalDamage1,
      totalDamage2,
      turns: battle.turns
    }
  });
});

export default router;
