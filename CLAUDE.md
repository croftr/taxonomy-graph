# Taxonomy Graph

A standalone taxonomic hierarchy graph database tracking biological life
relationships. Self-contained in this repo — no relation to any other project.

## Stack
- **Graph DB:** Neo4j 5 (local via Docker → Neo4j Aura when deployed)
- **App:** Next.js (App Router). API routes hold the Neo4j driver server-side;
  the browser never sees DB credentials.
- **Graph viz:** `react-force-graph-2d` (canvas, client-only via dynamic import)

## Schema
- Single node label **`:Taxon`** with `{ name, rank, rankOrder }` and an
  optional `{ common_name }` on species nodes. No per-rank labels.
- Single directed relationship **`(:Taxon)-[:CHILD_OF]->(:Taxon)`**, pointing
  from the more specific rank up to the more general one.
- `rankOrder` (0=domain … 7=species) gives ranks an explicit numeric ordering.

## Layout
- `docker-compose.yml` — local Neo4j (user `neo4j` / pass `taxonomy123`)
- `data/*.js` — organism lineages; `data/lineages.js` collects them all
- `scripts/seed.js` — idempotent seed (MERGE-based; shared ancestors dedupe so
  the graph branches, e.g. Canidae → Vulpes + Canis)
- `lib/neo4j.js` — driver singleton (survives hot-reload & serverless reuse)
- `app/api/lineage` — trace a taxon up to its domain
- `app/api/search` — partial name search
- `app/api/neighbors` — a node's 1-hop neighbors + edges (powers graph expand)
- `app/page.js` — lineage tracer
- `app/graph/page.js` — interactive graph: search a node, double-click /
  right-click to expand its connections and traverse the tree

## Commands
- `npm run db:up` — start Neo4j
- `npm run seed` — populate the graph (safe to re-run)
- `npm run dev` — start the app at http://localhost:3000

## Conventions
- DB env vars live in `.env.local` (`NEO4J_URI/USER/PASSWORD`). The seed script
  loads `.env.local` explicitly; Next.js loads it automatically.
- Seeds use `MERGE` on `name` (unique constraint) — always idempotent.
- Add a new organism: create a `data/<name>.js` lineage and add it to
  `data/lineages.js`, then re-run `npm run seed`.
