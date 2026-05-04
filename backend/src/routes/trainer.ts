import { Router } from 'express';
import { Trainer } from '../types';

const router = Router();

// Mock trainers data
const trainersDB: Trainer[] = [
  {
    id: '1',
    username: 'AshKetchum',
    email: 'ash@pokemon.com',
    avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/red.png',
    level: 50,
    xp: 125000,
    wins: 89,
    losses: 12,
    draws: 3,
    team: [],
    badges: ['Boulder', 'Cascade', 'Thunder', 'Rainbow', 'Soul', 'Marsh', 'Volcano', 'Earth'],
    rank: 1,
    createdAt: new Date('2024-01-01')
  },
  {
    id: '2',
    username: 'Misty',
    email: 'misty@cerulean.com',
    avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/misty.png',
    level: 42,
    xp: 98000,
    wins: 67,
    losses: 23,
    draws: 5,
    team: [],
    badges: ['Boulder', 'Cascade', 'Thunder'],
    rank: 2,
    createdAt: new Date('2024-01-15')
  },
  {
    id: '3',
    username: 'Brock',
    email: 'brock@pewter.com',
    avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/brock.png',
    level: 38,
    xp: 85000,
    wins: 55,
    losses: 30,
    draws: 2,
    team: [],
    badges: ['Boulder', 'Cascade'],
    rank: 3,
    createdAt: new Date('2024-02-01')
  },
  {
    id: '4',
    username: 'GaryOak',
    email: 'gary@pallet.com',
    avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/blue.png',
    level: 45,
    xp: 110000,
    wins: 78,
    losses: 18,
    draws: 4,
    team: [],
    badges: ['Boulder', 'Cascade', 'Thunder', 'Rainbow', 'Soul'],
    rank: 4,
    createdAt: new Date('2024-01-10')
  },
  {
    id: '5',
    username: 'Lance',
    email: 'lance@elite.com',
    avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/lance.png',
    level: 55,
    xp: 150000,
    wins: 95,
    losses: 8,
    draws: 1,
    team: [],
    badges: ['Boulder', 'Cascade', 'Thunder', 'Rainbow', 'Soul', 'Marsh', 'Volcano', 'Earth'],
    rank: 5,
    createdAt: new Date('2024-01-05')
  }
];

// Get all trainers
router.get('/', (req, res) => {
  const { search, rank } = req.query;
  let result = [...trainersDB];

  if (search && typeof search === 'string') {
    result = result.filter(t => 
      t.username.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (rank === 'true') {
    result.sort((a, b) => a.rank - b.rank);
  }

  res.json({ success: true, data: result, count: result.length });
});

// Get trainer by ID
router.get('/:id', (req, res) => {
  const trainer = trainersDB.find(t => t.id === req.params.id);

  if (!trainer) {
    return res.status(404).json({ success: false, message: 'Trainer not found' });
  }

  res.json({ success: true, data: trainer });
});

// Get trainer stats
router.get('/:id/stats', (req, res) => {
  const trainer = trainersDB.find(t => t.id === req.params.id);

  if (!trainer) {
    return res.status(404).json({ success: false, message: 'Trainer not found' });
  }

  const totalBattles = trainer.wins + trainer.losses + trainer.draws;
  const winRate = totalBattles > 0 ? ((trainer.wins / totalBattles) * 100).toFixed(1) : '0';

  res.json({
    success: true,
    data: {
      totalBattles,
      wins: trainer.wins,
      losses: trainer.losses,
      draws: trainer.draws,
      winRate: `${winRate}%`,
      level: trainer.level,
      xp: trainer.xp,
      badges: trainer.badges.length,
      rank: trainer.rank
    }
  });
});

export default router;
