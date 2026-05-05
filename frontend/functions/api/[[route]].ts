import { Hono } from 'hono';
import { cors } from 'hono/cors';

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
  { id: 25, name: 'Pikachu', types: ['electric'], stats: { hp: 35, attack: 55, defense: 40, specialAttack: 50, specialDefense: 50, speed: 90 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png' },
  { id: 65, name: 'Alakazam', types: ['psychic'], stats: { hp: 55, attack: 50, defense: 45, specialAttack: 135, specialDefense: 95, speed: 120 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/65.png' },
  { id: 94, name: 'Gengar', types: ['ghost', 'poison'], stats: { hp: 60, attack: 65, defense: 60, specialAttack: 130, specialDefense: 75, speed: 110 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/94.png' },
  { id: 130, name: 'Gyarados', types: ['water', 'flying'], stats: { hp: 95, attack: 125, defense: 79, specialAttack: 60, specialDefense: 100, speed: 81 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/130.png' },
  { id: 131, name: 'Lapras', types: ['water', 'ice'], stats: { hp: 130, attack: 85, defense: 80, specialAttack: 85, specialDefense: 95, speed: 60 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/131.png' },
  { id: 143, name: 'Snorlax', types: ['normal'], stats: { hp: 160, attack: 110, defense: 65, specialAttack: 65, specialDefense: 110, speed: 30 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/143.png' },
  { id: 149, name: 'Dragonite', types: ['dragon', 'flying'], stats: { hp: 91, attack: 134, defense: 95, specialAttack: 100, specialDefense: 100, speed: 80 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/149.png' },
  { id: 150, name: 'Mewtwo', types: ['psychic'], stats: { hp: 106, attack: 110, defense: 90, specialAttack: 154, specialDefense: 90, speed: 130 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/150.png' },
  { id: 151, name: 'Mew', types: ['psychic'], stats: { hp: 100, attack: 100, defense: 100, specialAttack: 100, specialDefense: 100, speed: 100 }, sprite: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/151.png' },
];

const TYPE_CHART = {
  fire: { grass: 2, water: 0.5, rock: 0.5, fire: 0.5, ice: 2, bug: 2, steel: 2 },
  water: { fire: 2, grass: 0.5, water: 0.5, ground: 2, rock: 2 },
  grass: { water: 2, fire: 0.5, grass: 0.5, poison: 0.5, ground: 2, rock: 2, flying: 0.5, ice: 0.5 },
  electric: { water: 2, grass: 0.5, electric: 0.5, ground: 0, flying: 2 },
  ice: { grass: 2, ground: 2, flying: 2, water: 0.5, fire: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0 },
  ghost: { psychic: 2, ghost: 2, dark: 0.5, normal: 0 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { psychic: 2, ghost: 2, fighting: 0.5, dark: 0.5, fairy: 0.5 },
  fairy: { fighting: 2, dragon: 2, dark: 2, poison: 0.5, steel: 0.5, fire: 0.5 },
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fighting: { normal: 2, rock: 2, ice: 2, flying: 0.5, poison: 0.5, bug: 0.5, psychic: 0.5, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2, ice: 0.5 },
  flying: { grass: 2, electric: 0.5, fighting: 2, bug: 2, rock: 0.5, ice: 0.5, steel: 0.5 },
  bug: { grass: 2, fire: 0.5, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, flying: 2, bug: 2, fighting: 0.5, ground: 0.5, steel: 0.5 },
  steel: { rock: 2, ice: 2, fairy: 2, steel: 0.5, fire: 0.5, water: 0.5, electric: 0.5 },
};

const battles = new Map();

const app = new Hono();
app.use('*', cors({ origin: '*' }));

app.get('/api/health', (c) => c.json({ status: 'OK' }));

app.get('/api/pokemon', (c) => {
  const limit = parseInt(c.req.query('limit') || '20');
  const offset = parseInt(c.req.query('offset') || '0');
  return c.json({ success: true, data: POKEMON_DATA.slice(offset, offset + limit), total: POKEMON_DATA.length });
});

app.get('/api/pokemon/:id', (c) => {
  const id = parseInt(c.req.param('id'));
  const pokemon = POKEMON_DATA.find(p => p.id === id);
  if (!pokemon) return c.json({ success: false }, 404);
  return c.json({ success: true, data: pokemon });
});

app.post('/api/battles/create', async (c) => {
  const body = await c.req.json();
  const battle = {
    id: `battle-${Date.now()}`,
    ...body,
    winner: null,
    status: 'active',
    turns: [],
    createdAt: new Date().toISOString(),
  };
  battles.set(battle.id, battle);
  return c.json({ success: true, data: battle });
});

app.get('/api/battles/:id', (c) => {
  const battle = battles.get(c.req.param('id'));
  if (!battle) return c.json({ success: false }, 404);
  return c.json({ success: true, data: battle });
});

app.post('/api/battles/:id/turn', async (c) => {
  const battle = battles.get(c.req.param('id'));
  if (!battle || battle.status === 'completed') return c.json({ success: false });

  const body = await c.req.json();
  const p1 = POKEMON_DATA.find(p => p.id === body.player1PokemonId);
  const p2 = POKEMON_DATA.find(p => p.id === body.player2PokemonId);

  function calcDamage(attacker, defender, move) {
    const basePower = 80;
    let effectiveness = 1;
    defender.types.forEach(type => {
      effectiveness *= TYPE_CHART[move.toLowerCase()]?.[type] || 1;
    });
    const damage = Math.floor(((2 * 50 / 5 + 2) * basePower * (attacker.stats.specialAttack / defender.stats.specialDefense) / 50 + 2) * effectiveness);
    return { damage: Math.max(1, damage), effectiveness };
  }

  const p1Result = calcDamage(p1, p2, body.player1Move);
  const p2Result = calcDamage(p2, p1, body.player2Move);

  const prev = battle.turns[battle.turns.length - 1];
  const p1Hp = Math.max(0, (prev ? prev.player1Hp : p1.stats.hp) - p2Result.damage);
  const p2Hp = Math.max(0, (prev ? prev.player2Hp : p2.stats.hp) - p1Result.damage);

  const turn = {
    turn: battle.turns.length + 1,
    player1Pokemon: p1.id,
    player2Pokemon: p2.id,
    player1Move: body.player1Move,
    player2Move: body.player2Move,
    player1Damage: p1Result.damage,
    player2Damage: p2Result.damage,
    log: `${p1.name} used ${body.player1Move}! ${p2.name} used ${body.player2Move}!`,
    player1Hp: p1Hp,
    player2Hp: p2Hp,
  };

  battle.turns.push(turn);
  if (p1Hp <= 0 || p2Hp <= 0) {
    battle.status = 'completed';
    battle.winner = p1Hp <= 0 && p2Hp <= 0 ? 'draw' : p2Hp <= 0 ? 'player1' : 'player2';
  }

  return c.json({ success: true, data: { turn, battleStatus: battle.status, winner: battle.winner, p1Effectiveness: p1Result.effectiveness, p2Effectiveness: p2Result.effectiveness } });
});

export default app;
