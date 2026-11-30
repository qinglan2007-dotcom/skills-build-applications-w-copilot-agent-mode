import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

interface Team {
  name: string;
  mascot?: string;
  members: string[];
}

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch(() => setError('Unable to load teams'))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <section><h2>Teams</h2><p role="status">Loading teams...</p></section>;
  if (error) return <p role="alert">Unable to load teams: {error}</p>;
  if (teams.length === 0) return <CapabilityCard title="Teams" description="No teams available." />;
  return (
    <section>
      <h2>Teams</h2>
      <ul>{teams.map((team, index) => <li key={index}>{team.name}{team.mascot ? ` - ${team.mascot}` : ''}</li>)}</ul>
    </section>
  );
}
