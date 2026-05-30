'use client';

import { useState } from 'react';

export default function Home() {
  const [name, setName] = useState('Vulpes vulpes');
  const [lineage, setLineage] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchLineage(e) {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/lineage?name=${encodeURIComponent(name)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Request failed');
      setLineage(data.lineage);
    } catch (err) {
      setError(err.message);
      setLineage(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '3rem 1.5rem' }}>
      <h1 style={{ fontSize: '1.6rem', marginBottom: '0.25rem' }}>
        🦊 Taxonomy Graph
      </h1>
      <p style={{ color: '#8b949e', marginTop: 0 }}>
        Trace an organism from its species up to its cellular domain.
      </p>
      <p style={{ marginTop: '0.5rem' }}>
        <a href="/graph" style={{ color: '#58a6ff' }}>
          → Open the interactive graph view
        </a>
      </p>

      <form onSubmit={fetchLineage} style={{ display: 'flex', gap: 8, margin: '1.5rem 0' }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Taxon name, e.g. Vulpes vulpes"
          style={{
            flex: 1,
            padding: '0.6rem 0.75rem',
            borderRadius: 8,
            border: '1px solid #30363d',
            background: '#161b22',
            color: '#e6edf3',
            fontSize: '1rem',
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: '0.6rem 1.1rem',
            borderRadius: 8,
            border: 'none',
            background: '#238636',
            color: 'white',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {loading ? '…' : 'Trace'}
        </button>
      </form>

      {error && (
        <p style={{ color: '#f85149' }}>⚠️ {error}</p>
      )}

      {lineage && (
        <ol style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {lineage.map((t, i) => (
            <li
              key={t.name}
              style={{
                padding: '0.75rem 1rem',
                marginLeft: i * 18,
                marginBottom: 6,
                borderLeft: '2px solid #30363d',
                background: '#161b22',
                borderRadius: '0 8px 8px 0',
              }}
            >
              <span style={{ color: '#8b949e', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                {t.rank}
              </span>
              <div style={{ fontSize: '1.05rem', fontWeight: 600 }}>
                {t.name}
                {t.common_name && (
                  <span style={{ color: '#58a6ff', fontWeight: 400 }}> — {t.common_name}</span>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
