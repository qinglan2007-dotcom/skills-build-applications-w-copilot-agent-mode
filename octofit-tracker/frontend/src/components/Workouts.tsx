import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

interface WorkoutSuggestion {
  title: string;
  reason: string;
}

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ suggestions: WorkoutSuggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch(() => setError('Unable to load workout suggestions'))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <section><h2>Workout suggestions</h2><p role="status">Loading workout suggestions...</p></section>;
  if (error) return <p role="alert">Unable to load workout suggestions: {error}</p>;
  if (suggestions.length === 0) return <CapabilityCard title="Workout suggestions" description="No workout suggestions available." />;
  return (
    <section>
      <h2>Workout suggestions</h2>
      <ul>{suggestions.map((suggestion, index) =>
        <li key={index}>{suggestion.title} - {suggestion.reason}</li>
      )}</ul>
    </section>
  );
}
