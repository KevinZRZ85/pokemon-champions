import { Router } from 'express';
import { Pokemon } from '../types';
import pokemonData from '../data/pokemon_gen1.json';

const router = Router();

// Load all 151 Pokemon
const pokemonDB: Pokemon[] = pokemonData as Pokemon[];

// Type effectiveness chart
const typeEffectiveness: Record<string, Record<string, number>> = {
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

// Get all Pokemon
router.get('/', (req, res) => {
  const { type, search, limit = '151', offset = '0' } = req.query;
  let result = [...pokemonDB];

  if (type && typeof type === 'string') {
    result = result.filter(p => p.types.includes(type.toLowerCase()));
  }

  if (search && typeof search === 'string') {
    const searchLower = search.toLowerCase();
    result = result.filter(p => 
      p.name.toLowerCase().includes(searchLower) ||
      (p.name_zh && p.name_zh.includes(search))
    );
  }

  // Pagination
  const limitNum = parseInt(limit as string);
  const offsetNum = parseInt(offset as string);
  const paginatedResult = result.slice(offsetNum, offsetNum + limitNum);

  res.json({ 
    success: true, 
    data: paginatedResult, 
    count: paginatedResult.length,
    total: result.length,
    offset: offsetNum,
    limit: limitNum
  });
});

// Get Pokemon by ID
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const pokemon = pokemonDB.find(p => p.id === id);

  if (!pokemon) {
    return res.status(404).json({ success: false, message: 'Pokemon not found' });
  }

  res.json({ success: true, data: pokemon });
});

// Get all types
router.get('/types/all', (req, res) => {
  const types = [...new Set(pokemonDB.flatMap(p => p.types))];
  res.json({ success: true, data: types });
});

// Get type effectiveness
router.get('/types/effectiveness', (req, res) => {
  const { attacker, defender } = req.query;
  
  if (!attacker || !defender) {
    return res.status(400).json({ success: false, message: 'Need attacker and defender types' });
  }

  const attackerType = (attacker as string).toLowerCase();
  const defenderTypes = (defender as string).split(',');

  let multiplier = 1;
  defenderTypes.forEach(defType => {
    const effectiveness = typeEffectiveness[attackerType]?.[defType.toLowerCase()];
    if (effectiveness !== undefined) {
      multiplier *= effectiveness;
    }
  });

  let effectivenessText = '正常';
  if (multiplier === 0) effectivenessText = '无效';
  else if (multiplier < 1) effectivenessText = '效果不佳';
  else if (multiplier > 1) effectivenessText = '效果拔群';
  else if (multiplier >= 4) effectivenessText = '超级有效';

  res.json({
    success: true,
    data: {
      attacker: attackerType,
      defender: defenderTypes,
      multiplier,
      effectiveness: effectivenessText
    }
  });
});

// Get random Pokemon for battle
router.get('/random/:count', (req, res) => {
  const count = parseInt(req.params.count) || 1;
  const shuffled = [...pokemonDB].sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, Math.min(count, 6));
  
  res.json({ success: true, data: selected, count: selected.length });
});

export default router;
