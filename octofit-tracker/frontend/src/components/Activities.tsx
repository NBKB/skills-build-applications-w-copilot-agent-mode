import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Activity = {
  type?: string;
  minutes?: number;
  points?: number;
};

export default function Activities() {
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    getJson<{ activities: Activity[] }>('/api/activities')
      .then((response) => {
        if (active) setActivities(response.activities ?? []);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load activities');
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
        <h2 className="h4">Activities</h2>
        <p>Track student activity minutes and points.</p>
        {loading && <p role="status">Loading activities...</p>}
        {!loading && error && <p role="alert">Unable to load activities: {error}</p>}
        {!loading && !error && activities.length === 0 && <p>No activities available.</p>}
        {!loading && !error && activities.length > 0 && (
          <ul className="list-unstyled mb-0">
            {activities.map((activity, index) => (
              <li key={index}>
                {[activity.type, activity.minutes, activity.points].filter((value) => value !== undefined).join(' - ')}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
