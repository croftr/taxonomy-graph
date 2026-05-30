import dotenv from 'dotenv';
import neo4j from 'neo4j-driver';
import { lineages } from '../data/lineages.js';
import { rootNode } from '../data/root.js';
import { about } from '../data/about.js';

// Next.js auto-loads .env.local, but plain Node + dotenv defaults to .env.
// Load .env.local explicitly so the script and the app share one config file.
dotenv.config({ path: '.env.local' });

// Standalone script (run via `npm run seed`). It uses its own driver instance
// rather than lib/neo4j.js so it can cleanly open and close around the process.
const driver = neo4j.driver(
  process.env.NEO4J_URI,
  neo4j.auth.basic(process.env.NEO4J_USER, process.env.NEO4J_PASSWORD),
  { disableLosslessIntegers: true }
);

// Upsert one lineage: its nodes, then its CHILD_OF chain. MERGE makes this
// idempotent AND makes shared ancestors (Canidae, Eukaryote, ...) reuse the
// existing node instead of duplicating — so the graph branches naturally.
async function seedLineage(session, lineage) {
  await session.run(
    `UNWIND $nodes AS n
     MERGE (t:Taxon {name: n.name})
     SET t.rank = n.rank,
         t.rankOrder = n.rankOrder,
         t.common_name = n.common_name`,
    { nodes: lineage }
  );

  const pairs = lineage.slice(1).map((node, i) => ({
    child: node.name,
    parent: lineage[i].name,
  }));

  await session.run(
    `UNWIND $pairs AS p
     MATCH (child:Taxon {name: p.child})
     MATCH (parent:Taxon {name: p.parent})
     MERGE (child)-[:CHILD_OF]->(parent)`,
    { pairs }
  );
}

async function seed() {
  const session = driver.session();
  try {
    // 1. Uniqueness constraint: a taxon name is unique. Makes MERGE fast and
    //    guards against duplicates. Idempotent (IF NOT EXISTS).
    await session.run(
      `CREATE CONSTRAINT taxon_name_unique IF NOT EXISTS
       FOR (t:Taxon) REQUIRE t.name IS UNIQUE`
    );

    // 2. Seed every lineage.
    for (const lineage of lineages) {
      await seedLineage(session, lineage);
    }

    // 2b. Add the single root (Life) and link EVERY domain to it. Using rank to
    //     find domains means future domains (e.g. Bacteria) attach automatically
    //     on the next seed with no further edits.
    await session.run(
      `MERGE (root:Taxon {name: $root.name})
       SET root.rank = $root.rank, root.rankOrder = $root.rankOrder
       WITH root
       MATCH (d:Taxon {rank: 'domain'})
       MERGE (d)-[:CHILD_OF]->(root)`,
      { root: rootNode }
    );

    // 2c. Attach human-readable descriptions (the `about` property) to nodes.
    const aboutEntries = Object.entries(about).map(([name, text]) => ({ name, about: text }));
    await session.run(
      `UNWIND $entries AS e
       MATCH (t:Taxon {name: e.name})
       SET t.about = e.about`,
      { entries: aboutEntries }
    );

    // 3. Sanity check: print the full path for every species (leaf) node.
    const paths = await session.run(
      `MATCH (s:Taxon) WHERE NOT ()-[:CHILD_OF]->(s)
       MATCH path = (s)-[:CHILD_OF*]->(root:Taxon)
       WHERE NOT (root)-[:CHILD_OF]->()
       RETURN coalesce(s.common_name, s.name) AS label,
              [n IN nodes(path) | n.rank + ': ' + n.name] AS lineage
       ORDER BY s.name`
    );

    console.log('\n✅ Seed complete.\n');
    for (const rec of paths.records) {
      console.log(`— ${rec.get('label')} (species → domain):`);
      console.log('  ' + rec.get('lineage').join('\n  ') + '\n');
    }

    // 4. Prove the branching: which taxa have more than one direct child?
    const branches = await session.run(
      `MATCH (parent:Taxon)<-[:CHILD_OF]-(child:Taxon)
       WITH parent, collect(child.name) AS children
       WHERE size(children) > 1
       RETURN parent.rank + ': ' + parent.name AS branchPoint, children`
    );

    if (branches.records.length) {
      console.log('🌳 Branch points (shared ancestors with >1 child):');
      for (const rec of branches.records) {
        console.log(`  ${rec.get('branchPoint')} → ${rec.get('children').join(', ')}`);
      }
      console.log();
    }
  } finally {
    await session.close();
    await driver.close();
  }
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
