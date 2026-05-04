import { Hono } from 'hono';
import { cors } from 'hono/cors';

// ========== 宝可梦数据 ==========
const POKEMON_DATA = [
  { id: 1, name: 'Bulbasaur', types: ['grass', 'poison'], stats: { hp: 45, attack: 49, defense: 49, specialAttack: 65, specialDefense: 65, speed: 45 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png' },
  { id: 2, name: 'Ivysaur', types: ['grass', 'poison'], stats: { hp: 60, attack: 62, defense: 63, specialAttack: 80, specialDefense: 80, speed: 60 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/2.png' },
  { id: 3, name: 'Venusaur', types: ['grass', 'poison'], stats: { hp: 80, attack: 82, defense: 83, specialAttack: 100, specialDefense: 100, speed: 80 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/3.png' },
  { id: 4, name: 'Charmander', types: ['fire'], stats: { hp: 39, attack: 52, defense: 43, specialAttack: 60, specialDefense: 50, speed: 65 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png' },
  { id: 5, name: 'Charmeleon', types: ['fire'], stats: { hp: 58, attack: 64, defense: 58, specialAttack: 80, specialDefense: 65, speed: 80 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/5.png' },
  { id: 6, name: 'Charizard', types: ['fire', 'flying'], stats: { hp: 78, attack: 84, defense: 78, specialAttack: 109, specialDefense: 85, speed: 100 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/6.png' },
  { id: 7, name: 'Squirtle', types: ['water'], stats: { hp: 44, attack: 48, defense: 65, specialAttack: 50, specialDefense: 64, speed: 43 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png' },
  { id: 8, name: 'Wartortle', types: ['water'], stats: { hp: 59, attack: 63, defense: 80, specialAttack: 65, specialDefense: 80, speed: 58 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/8.png' },
  { id: 9, name: 'Blastoise', types: ['water'], stats: { hp: 79, attack: 83, defense: 100, specialAttack: 85, specialDefense: 105, speed: 78 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/9.png' },
  { id: 10, name: 'Caterpie', types: ['bug'], stats: { hp: 45, attack: 30, defense: 35, specialAttack: 20, specialDefense: 20, speed: 45 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/10.png' },
  { id: 25, name: 'Pikachu', types: ['electric'], stats: { hp: 35, attack: 55, defense: 40, specialAttack: 50, specialDefense: 50, speed: 90 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png' },
  { id: 26, name: 'Raichu', types: ['electric'], stats: { hp: 60, attack: 90, defense: 55, specialAttack: 90, specialDefense: 80, speed: 110 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/26.png' },
  { id: 39, name: 'Jigglypuff', types: ['normal', 'fairy'], stats: { hp: 115, attack: 45, defense: 20, specialAttack: 45, specialDefense: 25, speed: 20 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/39.png' },
  { id: 65, name: 'Alakazam', types: ['psychic'], stats: { hp: 55, attack: 50, defense: 45, specialAttack: 135, specialDefense: 95, speed: 120 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/65.png' },
  { id: 94, name: 'Gengar', types: ['ghost', 'poison'], stats: { hp: 60, attack: 65, defense: 60, specialAttack: 130, specialDefense: 75, speed: 110 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/94.png' },
  { id: 130, name: 'Gyarados', types: ['water', 'flying'], stats: { hp: 95, attack: 125, defense: 79, specialAttack: 60, specialDefense: 100, speed: 81 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/130.png' },
  { id: 131, name: 'Lapras', types: ['water', 'ice'], stats: { hp: 130, attack: 85, defense: 80, specialAttack: 85, specialDefense: 95, speed: 60 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/131.png' },
  { id: 143, name: 'Snorlax', types: ['normal'], stats: { hp: 160, attack: 110, defense: 65, specialAttack: 65, specialDefense: 110, speed: 30 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/143.png' },
  { id: 149, name: 'Dragonite', types: ['dragon', 'flying'], stats: { hp: 91, attack: 134, defense: 95, specialAttack: 100, specialDefense: 100, speed: 80 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/149.png' },
  { id: 150, name: 'Mewtwo', types: ['psychic'], stats: { hp: 106, attack: 110, defense: 90, specialAttack: 154, specialDefense: 90, speed: 130 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/150.png' },
  { id: 151, name: 'Mew', types: ['psychic'], stats: { hp: 100, attack: 100, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/151.png' },
];

// ========== 属性相克表 ==========
const TYPE_CHART: Record<string, Record<string, number>> = {
  fire: { grass: 2, water: 0.5, rock: 0.5, fire: 0.5, ice: 2, bug: 2, steel: 2 },
  water: { fire: 2, grass: 0.5, water: 0.5, ground: 2, rock: 2, ice: 0.5 },
  grass: { water: 2, fire: 0.5, grass: 0.5, poison: 0.5, ground: 2, rock: 2, bug: 0.5, flying: 0.5, ice: 0.5 },
  electric: { water: 2, grass: 0.5, electric: 0.5, ground: 0, flying: 2 },
  ice: { grass: 2, ground: 2, flying: 2, water: 0.5, fire: 0.5, ice: 0.5 },
  fighting: { normal: 2, rock: 2, ice: 2, flying: 0.5, poison: 0.5, bug: 0.5, psychic: 0.5, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2, ice: 0.5 },
  flying: { grass: 2, electric: 0.5, fighting: 2, bug: 2, rock: 0.5, ice: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: { grass: 2, fire: 0.5, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, flying: 2, bug: 2, fighting: 0.5, ground: 0.5, steel: 0.5 },
  ghost: { psychic: 2, ghost: 2, dark: 0.5, normal: 0, steel: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { psychic: 2, ghost: 2, fighting: 0.5, dark: 0.5, fairy: 0.5 },
  steel: { rock: 2, ice: 2, fairy: 2, steel: 0.5, fire: 0.5, water: 0.5, electric: 0.5 },
  fairy: { fighting: 2, dragon: 2, dark: 2, poison: 0.5, steel: 0.5, fire: 0.5 },
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
};

// ========== 对战存储 ==========
interface Battle {
  id: string;
  player1: string;
  player2: string;
  player1Team: number[];
  player2Team: number[];
  winner: string | null;
  status: 'active' | 'completed';
  turns: any[];
  createdAt: string;
}

const battles = new Map<string, Battle>();

// ========== Hono App ==========
const app = new Hono();

app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

// Health check
app.get('/api/health', (c) => c.json({ status: 'OK', timestamp: new Date().toISOString() }));

// Get all Pokemon
app.get('/api/pokemon', (c) => {
  const limit = parseInt(c.req.query('limit') || '20');
  const offset = parseInt(c.req.query('offset') || '0');
  return c.json({
    success: true,
    data: POKEMON_DATA.slice(offset, offset + limit),
    total: POKEMON_DATA.length,
  });
});

// Get single Pokemon
app.get('/api/pokemon/:id', (c) => {
  const id = parseInt(c.req.param('id'));
  const pokemon = POKEMON_DATA.find(p => p.id === id);
  if (!pokemon) return c.json({ success: false, message: 'Pokemon not found' }, 404);
  return c.json({ success: true, data: pokemon });
});

// Create battle
app.post('/api/battles/create', async (c) => {
  const body = await c.req.json();
  const { player1, player2, player1Team, player2Team } = body;
  if (!player1 || !player2 || !player1Team || !player2Team) {
    return c.json({ success: false, message: 'Need player1, player2, and both teams' });
  }
  const battle: Battle = {
    id: `battle-${Date.now()}`,
    player1, player2, player1Team, player2Team,
    winner: null, status: 'active', turns: [],
    createdAt: new Date().toISOString(),
  };
  battles.set(battle.id, battle);
  return c.json({ success: true, data: battle });
});

// Get battle
app.get('/api/battles/:id', (c) => {
  const battle = battles.get(c.req.param('id'));
  if (!battle) return c.json({ success: false, message: 'Battle not found' }, 404);
  return c.json({ success: true, data: battle });
});

// Execute turn
app.post('/api/battles/:id/turn', async (c) => {
  const battle = battles.get(c.req.param('id'));
  if (!battle) return c.json({ success: false, message: 'Battle not found' }, 404);
  if (battle.status === 'completed') return c.json({ success: false, message: 'Battle already ended' });

  const body = await c.req.json();
  const { player1PokemonId, player2PokemonId, player1Move, player2Move } = body;

  const p1 = POKEMON_DATA.find(p => p.id === player1PokemonId);
  const p2 = POKEMON_DATA.find(p => p.id === player2PokemonId);
  if (!p1 || !p2) return c.json({ success: false, message: 'Invalid Pokemon' });

  // Calculate damage
  function calculateDamage(attacker: any, defender: any, move: string): { damage: number; effectiveness: number; log: string } {
    const basePower = 80;
    const attackStat = attacker.stats.specialAttack;
    const defenseStat = defender.stats.specialDefense;
    let effectiveness = 1;
    defender.types.forEach((type: string) => {
      const typeEffectiveness = TYPE_CHART[move.toLowerCase()]?.[type] || 1;
      effectiveness *= typeEffectiveness;
    });
    const damage = Math.floor(((2 * 50 / 5 + 2) * basePower * (attackStat / defenseStat) / 50 + 2) * effectiveness);
    let log = `${attacker.name} used ${move}!`;
    if (effectiveness > 1) log += ` It's super effective!`;
    else if (effectiveness < 1 && effectiveness > 0) log += ` It's not very effective...`;
    else if (effectiveness === 0) log += ` It had no effect!`;
    return { damage: Math.max(1, damage), effectiveness, log };
  }

  const p1Result = calculateDamage(p1, p2, player1Move);
  const p2Result = calculateDamage(p2, p1, player2Move);

  const prevTurn = battle.turns[battle.turns.length - 1];
  const p1CurrentHp = prevTurn ? prevTurn.player1Hp : p1.stats.hp;
  const p2CurrentHp = prevTurn ? prevTurn.player2Hp : p2.stats.hp;

  const p1NewHp = Math.max(0, p1CurrentHp - p2Result.damage);
  const p2NewHp = Math.max(0, p2CurrentHp - p1Result.damage);

  const turn = {
    turn: battle.turns.length + 1,
    player1Pokemon: p1.id,
    player2Pokemon: p2.id,
    player1Move,
    player2Move,
    player1Damage: p1Result.damage,
    player2Damage: p2Result.damage,
    log: `${p1Result.log} ${p2Result.log}`,
    player1Hp: p1NewHp,
    player2Hp: p2NewHp,
  };

  battle.turns.push(turn);

  if (p1NewHp <= 0 || p2NewHp <= 0) {
    battle.status = 'completed';
    if (p1NewHp <= 0 && p2NewHp <= 0) battle.winner = 'draw';
    else if (p2NewHp <= 0) battle.winner = 'player1';
    else battle.winner = 'player2';
  }

  return c.json({
    success: true,
    data: {
      turn,
      battleStatus: battle.status,
      winner: battle.winner,
      p1Effectiveness: p1Result.effectiveness,
      p2Effectiveness: p2Result.effectiveness,
    }
  });
});

// Export for Cloudflare Workers
export default app;
