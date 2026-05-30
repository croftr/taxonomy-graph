'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

// Canvas-based force graph. Must be client-only (no SSR) — it touches window.
const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), { ssr: false });

// Color each rank distinctly so the hierarchy reads at a glance.
const RANK_COLORS = {
  domain: '#e377c2',
  kingdom: '#9467bd',
  phylum: '#1f77b4',
  class: '#17becf',
  order: '#2ca02c',
  family: '#bcbd22',
  genus: '#ff7f0e',
  species: '#d62728',
};
const colorFor = (rank) => RANK_COLORS[rank] ?? '#8b949e';

// Internal fields force-graph attaches to node objects — never show these in the
// properties panel. Everything else on the node is treated as a real property,
// so new properties added later appear automatically.
const HIDDEN_KEYS = new Set([
  'id', 'index', 'x', 'y', 'vx', 'vy', 'fx', 'fy', 'expanded', '__indexColor',
]);
const PROP_LABELS = { rank: 'Rank', rankOrder: 'Rank order', common_name: 'Common name' };

export default function GraphPage() {
  const fgRef = useRef(null);
  const [graph, setGraph] = useState({ nodes: [], links: [] });
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('Search a taxon (e.g. Mammalia) to begin.');
  const [size, setSize] = useState({ w: 800, h: 600 });
  const [selected, setSelected] = useState(null);

  // Track last click per node so we can detect a double-click (force-graph has
  // no native dblclick event).
  const lastClick = useRef({ id: null, t: 0 });
  // Mirror the selected id into a ref so the canvas draw fn can read it without
  // being re-created on every selection.
  const selectedIdRef = useRef(null);

  const select = useCallback((node) => {
    setSelected(node);
    selectedIdRef.current = node?.id ?? null;
  }, []);

  // Keep the canvas sized to the viewport.
  useEffect(() => {
    const update = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // --- Search ---------------------------------------------------------------
  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setResults(data.results ?? []);
      } catch {
        setResults([]);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  // Merge nodes/links into the visible graph WITHOUT replacing existing node
  // objects — force-graph stores x/y/vx/vy on them, so reusing the same object
  // references preserves layout and avoids the whole graph jumping on expand.
  const mergeIntoGraph = useCallback((newNodes, newLinks) => {
    setGraph((prev) => {
      const byId = new Map(prev.nodes.map((n) => [n.id, n]));
      let added = 0;
      for (const n of newNodes) {
        if (!byId.has(n.name)) {
          byId.set(n.name, { id: n.name, ...n });
          added++;
        }
      }

      // force-graph rewrites link.source/target into node objects after render,
      // so read .id when present to build a stable dedupe key.
      const idOf = (end) => (typeof end === 'object' ? end.id : end);
      const key = (l) => `${idOf(l.source)}->${idOf(l.target)}`;
      const seen = new Set(prev.links.map(key));
      const links = [...prev.links];
      for (const l of newLinks) {
        if (!seen.has(key(l))) {
          seen.add(key(l));
          links.push({ ...l });
        }
      }
      return { added, nodes: [...byId.values()], links };
    });
  }, []);

  // Pull a node's 1-hop neighbors and merge them in.
  const expand = useCallback(
    async (node) => {
      setStatus(`Expanding ${node.id}…`);
      try {
        const res = await fetch(`/api/neighbors?name=${encodeURIComponent(node.id)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? 'Expand failed');
        node.expanded = true;
        mergeIntoGraph(data.nodes, data.links);
        const others = data.nodes.length - 1;
        setStatus(
          others === 0
            ? `${node.id} has no further connections.`
            : `Expanded ${node.id} → ${others} connected node${others === 1 ? '' : 's'}.`
        );
      } catch (err) {
        setStatus(`⚠️ ${err.message}`);
      }
    },
    [mergeIntoGraph]
  );

  // Start a fresh graph from a search result (single seed node).
  const seedFrom = useCallback((taxon) => {
    setQuery('');
    setResults([]);
    const node = { id: taxon.name, ...taxon };
    setGraph({ nodes: [node], links: [] });
    select(node);
    setStatus(`Seeded ${taxon.name}. Double-click or right-click → expand to grow the graph.`);
  }, [select]);

  const handleNodeClick = useCallback(
    (node) => {
      const now = Date.now();
      const isDouble = lastClick.current.id === node.id && now - lastClick.current.t < 300;
      lastClick.current = { id: node.id, t: now };
      select(node); // single click → show properties in the side panel
      if (isDouble) expand(node); // double click → expand neighbors
    },
    [expand, select]
  );

  // Draw each node as a colored dot with its name label.
  const drawNode = useCallback((node, ctx, scale) => {
    const r = 5;
    const isSelected = node.id === selectedIdRef.current;

    // halo on the selected node
    if (isSelected) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, r + 4, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(88,166,255,0.25)';
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
    ctx.fillStyle = colorFor(node.rank);
    ctx.fill();
    // ring on un-expanded nodes hints "there may be more here"
    if (!node.expanded) {
      ctx.lineWidth = 1.5 / scale;
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.stroke();
    }
    if (isSelected) {
      ctx.lineWidth = 2 / scale;
      ctx.strokeStyle = '#58a6ff';
      ctx.stroke();
    }

    const label = node.common_name ? `${node.name} (${node.common_name})` : node.name;
    const fontSize = Math.max(10 / scale, 2);
    ctx.font = `${fontSize}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#e6edf3';
    ctx.fillText(label, node.x, node.y + r + 1);
  }, []);

  return (
    <div
      style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Overlay UI */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          zIndex: 10,
          width: 320,
          maxWidth: 'calc(100vw - 32px)',
        }}
      >
        <a href="/" style={{ color: '#8b949e', fontSize: '0.85rem', textDecoration: 'none' }}>
          ← back
        </a>
        <h1 style={{ fontSize: '1.2rem', margin: '0.4rem 0 0.75rem' }}>🌳 Tree of Life — Graph</h1>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a taxon… e.g. Mammalia"
          style={{
            width: '100%',
            padding: '0.55rem 0.7rem',
            borderRadius: 8,
            border: '1px solid #30363d',
            background: '#161b22',
            color: '#e6edf3',
            fontSize: '0.95rem',
            boxSizing: 'border-box',
          }}
        />

        {results.length > 0 && (
          <ul
            style={{
              listStyle: 'none',
              margin: '4px 0 0',
              padding: 4,
              background: '#161b22',
              border: '1px solid #30363d',
              borderRadius: 8,
            }}
          >
            {results.map((r) => (
              <li key={r.name}>
                <button
                  onClick={() => seedFrom(r)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.4rem 0.5rem',
                    background: 'transparent',
                    border: 'none',
                    color: '#e6edf3',
                    cursor: 'pointer',
                    borderRadius: 6,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8,
                      height: 8,
                      borderRadius: 8,
                      background: colorFor(r.rank),
                      marginRight: 8,
                    }}
                  />
                  {r.name}
                  <span style={{ color: '#8b949e' }}> · {r.rank}</span>
                  {r.common_name && <span style={{ color: '#58a6ff' }}> · {r.common_name}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}

        <p style={{ color: '#8b949e', fontSize: '0.8rem', marginTop: 10, lineHeight: 1.4 }}>
          {status}
        </p>
        <p style={{ color: '#6e7681', fontSize: '0.75rem', marginTop: 4 }}>
          Tip: <b>double-click</b> or <b>right-click</b> a node to expand its connections. Nodes
          with a white ring haven&apos;t been expanded yet.
        </p>
      </div>

      {/* Right-hand properties panel */}
      {selected && (
        <div
          style={{
            position: 'absolute',
            top: 16,
            right: 16,
            zIndex: 10,
            width: 300,
            maxWidth: 'calc(100vw - 32px)',
            maxHeight: 'calc(100vh - 32px)',
            overflowY: 'auto',
            background: '#161b22',
            border: '1px solid #30363d',
            borderRadius: 10,
            padding: '14px 16px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span
                style={{
                  display: 'inline-block',
                  width: 10,
                  height: 10,
                  borderRadius: 10,
                  background: colorFor(selected.rank),
                  marginRight: 8,
                }}
              />
              <span style={{ fontSize: '1.1rem', fontWeight: 700, fontStyle: 'italic' }}>
                {selected.name}
              </span>
            </div>
            <button
              onClick={() => select(null)}
              aria-label="Close"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#8b949e',
                cursor: 'pointer',
                fontSize: '1.1rem',
                lineHeight: 1,
              }}
            >
              ✕
            </button>
          </div>

          {selected.about && (
            <p style={{ fontSize: '0.9rem', lineHeight: 1.5, color: '#c9d1d9', marginTop: 12 }}>
              {selected.about}
            </p>
          )}

          <dl style={{ margin: '12px 0 0', fontSize: '0.85rem' }}>
            {Object.entries(selected)
              .filter(
                ([k, v]) =>
                  !HIDDEN_KEYS.has(k) &&
                  k !== 'name' &&
                  k !== 'about' &&
                  v != null &&
                  typeof v !== 'function'
              )
              .map(([k, v]) => (
                <div
                  key={k}
                  style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderTop: '1px solid #21262d' }}
                >
                  <dt style={{ color: '#8b949e' }}>{PROP_LABELS[k] ?? k}</dt>
                  <dd style={{ margin: 0, color: '#e6edf3', textAlign: 'right' }}>{String(v)}</dd>
                </div>
              ))}
          </dl>

          <button
            onClick={() => expand(selected)}
            style={{
              marginTop: 14,
              width: '100%',
              padding: '0.5rem',
              borderRadius: 8,
              border: '1px solid #30363d',
              background: '#21262d',
              color: '#e6edf3',
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            ⤢ Expand connections
          </button>
        </div>
      )}

      <ForceGraph2D
        ref={fgRef}
        width={size.w}
        height={size.h}
        graphData={graph}
        backgroundColor="#0d1117"
        nodeId="id"
        nodeRelSize={5}
        nodeCanvasObject={drawNode}
        nodePointerAreaPaint={(node, color, ctx) => {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(node.x, node.y, 8, 0, 2 * Math.PI);
          ctx.fill();
        }}
        linkColor={() => 'rgba(139,148,158,0.5)'}
        linkDirectionalArrowLength={4}
        linkDirectionalArrowRelPos={1}
        onNodeClick={handleNodeClick}
        onNodeRightClick={expand}
        onBackgroundClick={() => select(null)}
        cooldownTicks={80}
      />
    </div>
  );
}
