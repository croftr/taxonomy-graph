# Taxonomy Graph (POC)

A taxonomic hierarchy graph database tracking biological life relationships.
Proof-of-concept seeded with one fully-described organism — the **Red Fox**
(*Vulpes vulpes*) — traced up to its cellular domain.

## Stack

- **Graph DB:** Neo4j 5 (local via Docker → Neo4j Aura when deployed)
- **App:** Next.js (App Router) — API routes hold the DB driver, never the browser
- **Query language:** Cypher

## Schema

- Every node uses the single label **`:Taxon`** with `{ name, rank, rankOrder }`
  and an optional `{ common_name }` on the species node.
- A single directed relationship **`(:Taxon)-[:CHILD_OF]->(:Taxon)`** points
  from the more specific rank up to the more general one.

```
(Vulpes vulpes)-[:CHILD_OF]->(Vulpes)-[:CHILD_OF]->(Canidae)-> … ->(Eukaryote)
```

## Getting started

```bash
# 1. Install deps
npm install

# 2. Start Neo4j locally
npm run db:up          # docker compose up -d
#    Browser UI: http://localhost:7474  (user: neo4j / pass: taxonomy123)

# 3. Seed the Red Fox lineage (idempotent — safe to re-run)
npm run seed

# 4. Run the web app
npm run dev            # http://localhost:3000
```

## API

```
GET /api/lineage?name=Vulpes%20vulpes
```

Returns the full ancestry, ordered domain → species.

## Deploying later

- Push the Next.js app to **Vercel**.
- Provision a free **Neo4j Aura** instance; set `NEO4J_URI` (neo4j+s://…),
  `NEO4J_USER`, `NEO4J_PASSWORD` as Vercel env vars.
- Run the seed once against Aura. No code changes — only env vars differ.
