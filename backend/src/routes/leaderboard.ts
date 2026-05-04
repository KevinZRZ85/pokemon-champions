import { Router } from 'express';

const router = Router();

// Mock leaderboard data
const leaderboardData = [
  {
    rank: 1,
    trainerId: '5',
    username: 'Lance',
    avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/lance.png',
    wins: 95,
    losses: 8,
    draws: 1,
    winRate: '91.3%',
    level: 55,
    xp: 150000,
    badges: 8,
    streak: 12
  },
  {
    rank: 2,
    trainerId: '1',
    username: 'AshKetchum',
    avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/red.png',
    wins: 89,
    losses: 12,
    draws: 3,
    winRate: '87.3%',
    level: 50,
    xp: 125000,
    badges: 8,
    streak: 7
  },
  {
    rank: 3,
    trainerId: '4',
    username: 'GaryOak',
    avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/blue.png',
    wins: 78,
    losses: 18,
    draws: 4,
    winRate: '78.0%',
    level: 45,
    xp: 110000,
    badges: 5,
    streak: 3
  },
  {
    rank: 4,
    trainerId: '2',
    username: 'Misty',
    avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/misty.png',
    wins: 67,
    losses: 23,
    draws: 5,
    winRate: '71.3%',
    level: 42,
    xp: 98000,
    badges: 3,
    streak: 0
  },
  {
    rank: 5,
    trainerId: '3',
    username: 'Brock',
    avatar: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/trainers/brock.png',
    wins: 55,
    losses: 30,
    draws: 2,
    winRate: '63.2%',
    level: 38,
    xp: 85000,
    badges: 2,
    streak: 2
  }
];

// Get leaderboard
router.get('/', (req, res) => {
  const { limit = '10', sortBy = 'rank' } = req.query;
  const limitNum = parseInt(limit as string);

  let result = [...leaderboardData];

  if (sortBy === 'wins') {
    result.sort((a, b) => b.wins - a.wins);
  } else if (sortBy === 'winRate') {
    result.sort((a, b) => parseFloat(b.winRate) - parseFloat(a.winRate));
  } else {
    result.sort((a, b) => a.rank - b.rank);
  }

  res.json({
    success: true,
    data: result.slice(0, limitNum),
    total: leaderboardData.length
  });
});

// Get weekly top performers
router.get('/weekly', (req, res) => {
  const weeklyData = leaderboardData.map(entry => ({
    ...entry,
    weeklyWins: Math.floor(entry.wins * 0.3),
    weeklyBattles: Math.floor((entry.wins + entry.losses) * 0.3)
  })).sort((a, b) => b.weeklyWins - a.weeklyWins);

  res.json({
    success: true,
    data: weeklyData,
    week: '2026-W18'
  });
});

export default router;
