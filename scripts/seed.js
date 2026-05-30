import dotenv from 'dotenv';
import neo4j from 'neo4j-driver';

// Next.js auto-loads .env.local, but plain Node + dotenv defaults to .env.
// Load .env.local explicitly so the script and the app share one config file.
dotenv.config({ path: '.env.local' });
import { redFoxLineage } from '../data/red-fox.js';

// Standalone script (run via `npm run seed`). It uses its own driver instance
// rather than lib/neo4j.js so it can cleanly open and close around the process.
const driver = neo4j.driver(
  process.env.NEO4J_URI,
  neo4j.auth.basic(process.env.NEO4J_USER, process.env.NEO4J_PASSWORD),
  { disableLosslessIntegers: true }
);

async function seed() {
  const session = driver.session();
  try {
    // 1. Uniqueness constraint: a taxon name is unique. This also makes MERGE
    //    fast and guards against accidental duplicates. Idempotent (IF NOT EXISTS).
    await session.run(
      `CREATE CONSTRAINT taxon_name_unique IF NOT EXISTS
       FOR (t:Taxon) REQUIRE t.name IS UNIQUE`
    );

    // 2. Upsert every node. MERGE = create-if-absent, so re-running is safe.
    //    We pass the whole lineage as a parameter and UNWIND it server-side.
    await session.run(
      `UNWIND $nodes AS n
       MERGE (t:Taxon {name: n.name})
       SET t.rank = n.rank,
           t.rankOrder = n.rankOrder,
           t.common_name = n.common_name`,
      { nodes: redFoxLineage }
    );

    // 3. Chain the CHILD_OF edges: each node points UP to the one above it.
    //    We build [{child, parent}, ...] pairs from adjacent lineage entries.
    const pairs = redFoxLineage.slice(1).map((node, i) => ({
      child: node.name,
      parent: redFoxLineage[i].name,
    }));

    await session.run(
      `UNWIND $pairs AS p
       MATCH (child:Taxon {name: p.child})
       MATCH (parent:Taxon {name: p.parent})
       MERGE (child)-[:CHILD_OF]->(parent)`,
      { pairs }
    );

    // 4. Read it back as a sanity check: full path from the species to the root.
    const check = await session.run(
      `MATCH path = (s:Taxon {name: 'Vulpes vulpes'})-[:CHILD_OF*]->(root:Taxon)
       WHERE NOT (root)-[:CHILD_OF]->()
       RETURN [n IN nodes(path) | n.rank + ': ' + n.name] AS lineage`
    );

    console.log('\n✅ Seed complete. Red Fox lineage (species → domain):\n');
    console.log(check.records[0].get('lineage').join('\n'));
    console.log();
  } finally {
    await session.close();
    await driver.close();
  }
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
