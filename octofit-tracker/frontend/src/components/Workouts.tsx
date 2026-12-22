import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type WorkoutSuggestion = {
  title?: string;
  focus?: string;
  minutes?: number;
  reason?: string;
};

export default function Workouts() {
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    getJson<{ suggestions: WorkoutSuggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((response) => {
        if (active) setSuggestions(response.suggestions ?? []);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load workout suggestions');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        <p>Recommend workouts from activity patterns.</p>
        {loading && <p role="status">Loading workout suggestions...</p>}
        {!loading && error && <p role="alert">Unable to load workout suggestions: {error}</p>}
        {!loading && !error && suggestions.length === 0 && <p>No workout suggestions available.</p>}
        {!loading && !error && suggestions.length > 0 && (
          <ul className="list-unstyled mb-0">
            {suggestions.map((suggestion, index) => (
              <li key={index}>
                {[suggestion.title, suggestion.focus, suggestion.minutes === undefined ? undefined : `${suggestion.minutes} minutes`, suggestion.reason]
                  .filter((value) => value !== undefined)
                  .join(' - ')}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
