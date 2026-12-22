import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = {
  teamName?: string;
  totalPoints?: number;
  rank?: number;
};

export default function Leaderboard() {
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((response) => {
        if (active) setLeaderboard(response.leaderboard ?? []);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load leaderboard');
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
        <h2 className="h4">Leaderboard</h2>
        <p>Compare team point totals.</p>
        {loading && <p role="status">Loading leaderboard...</p>}
        {!loading && error && <p role="alert">Unable to load leaderboard: {error}</p>}
        {!loading && !error && leaderboard.length === 0 && <p>No leaderboard scores available.</p>}
        {!loading && !error && leaderboard.length > 0 && (
          <ol className="mb-0">
            {leaderboard.map((entry, index) => (
              <li key={index}>
                {[entry.rank === undefined ? undefined : `Rank ${entry.rank}`, entry.teamName, entry.totalPoints]
                  .filter((value) => value !== undefined)
                  .join(' - ')}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
