import neo4j from 'neo4j-driver';

// The Neo4j driver is a heavy, connection-pooled object. We must create exactly
// ONE per process and reuse it. In Next.js dev the module is re-evaluated on hot
// reload, and on serverless a warm lambda is reused, so we stash it on globalThis
// to survive both and avoid leaking connection pools.
const globalForNeo4j = globalThis;

function createDriver() {
  const uri = process.env.NEO4J_URI;
  const user = process.env.NEO4J_USER;
  const password = process.env.NEO4J_PASSWORD;

  if (!uri || !user || !password) {
    throw new Error(
      'Missing Neo4j env vars. Set NEO4J_URI / NEO4J_USER / NEO4J_PASSWORD in .env.local'
    );
  }

  return neo4j.driver(uri, neo4j.auth.basic(user, password), {
    // keep idle connections short-lived on serverless
    maxConnectionLifetime: 60 * 1000,
    disableLosslessIntegers: true, // return plain JS numbers, not Neo4j Integer objects
  });
}

export const driver = globalForNeo4j.__neo4jDriver ?? createDriver();
if (!globalForNeo4j.__neo4jDriver) globalForNeo4j.__neo4jDriver = driver;

/**
 * Run a Cypher query in a single session and return plain JS objects.
 * Always closes the session; the driver/pool stays open and reused.
 */
export async function runQuery(cypher, params = {}) {
  const session = driver.session();
  try {
    const result = await session.run(cypher, params);
    return result.records.map((r) => r.toObject());
  } finally {
    await session.close();
  }
}
