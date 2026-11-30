import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

interface Ranking {
  teamName: string;
  totalPoints: number;
  rank: number;
}

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ leaderboard: Ranking[] }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch(() => setError('Unable to load leaderboard'))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <section><h2>Leaderboard</h2><p role="status">Loading leaderboard...</p></section>;
  if (error) return <p role="alert">Unable to load leaderboard: {error}</p>;
  if (leaderboard.length === 0) return <CapabilityCard title="Leaderboard" description="No rankings available." />;
  return (
    <section>
      <h2>Leaderboard</h2>
      <ol>{leaderboard.map((entry) =>
        <li key={entry.rank}>{entry.teamName}: {entry.totalPoints} points</li>
      )}</ol>
    </section>
  );
}
