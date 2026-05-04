export interface Pokemon {
  id: number;
  name: string;
  name_zh?: string;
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
  sprite_shiny?: string;
  height: number;
  weight: number;
}

export interface Trainer {
  id: string;
  username: string;
  email: string;
  avatar: string;
  level: number;
  xp: number;
  wins: number;
  losses: number;
  draws: number;
  team: number[];
  badges: string[];
  rank: number;
  createdAt: Date;
}

export interface Battle {
  id: string;
  player1: string;
  player2: string;
  player1Team?: number[];
  player2Team?: number[];
  winner: string | null;
  status: 'pending' | 'active' | 'completed';
  turns: BattleTurn[];
  createdAt: Date;
  completedAt: Date | null;
}

export interface BattleTurn {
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

export interface Move {
  name: string;
  type: string;
  power: number;
  accuracy: number;
  pp: number;
  category: 'physical' | 'special' | 'status';
}
