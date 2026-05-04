import BattleArenaClient from './BattleArenaClient';

export function generateStaticParams() {
  return [{ id: 'demo' }];
}

export default function BattleArenaPage() {
  return <BattleArenaClient />;
}
