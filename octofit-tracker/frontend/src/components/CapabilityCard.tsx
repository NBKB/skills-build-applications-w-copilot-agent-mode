import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Props = {
  title: string;
  description: string;
  path: string;
  responseKey: string;
  emptyText: string;
};

export function CapabilityCard({ title, description, path, responseKey, emptyText }: Props) {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<unknown[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    getJson<Record<string, unknown[]>>(path)
      .then((response) => {
        if (active) setItems(response[responseKey] ?? []);
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Unable to load data');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [path, responseKey]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {loading && <p role="status">Loading {title.toLowerCase()}...</p>}
        {!loading && error && <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>}
        {!loading && !error && items.length === 0 && <p>{emptyText}</p>}
        {!loading && !error && items.length > 0 && (
          <ul className="list-unstyled mb-0">
            {items.map((item, index) => (
              <li key={index}>{formatItem(item)}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function formatItem(item: unknown): string {
  if (!item || typeof item !== 'object') return String(item);

  const values = Object.values(item)
    .filter((value) => value !== null && value !== undefined)
    .map((value) => typeof value === 'object' ? JSON.stringify(value) : String(value));
  return values.join(' - ');
}
