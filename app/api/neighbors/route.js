import { NextResponse } from 'next/server';
import { runQuery } from '@/lib/neo4j';

// GET /api/neighbors?name=Mammalia
// Returns a node plus every node ONE hop away in either direction, with the
// CHILD_OF edges between them. This is the "expand" operation: the UI merges
// these into the visible graph so users can traverse the tree node by node.
//
// Edge direction is always child -> parent, so { source, target } in the
// response means "source CHILD_OF target".
export async function GET(request) {
  const name = request.nextUrl.searchParams.get('name');
  if (!name) {
    return NextResponse.json({ error: 'name is required' }, { status: 400 });
  }

  try {
    const rows = await runQuery(
      `MATCH (n:Taxon {name: $name})
       OPTIONAL MATCH (n)-[:CHILD_OF]->(parent:Taxon)
       OPTIONAL MATCH (child:Taxon)-[:CHILD_OF]->(n)
       RETURN n {.name, .rank, .rankOrder, .common_name, .about} AS center,
              collect(DISTINCT parent {.name, .rank, .rankOrder, .common_name, .about}) AS parents,
              collect(DISTINCT child  {.name, .rank, .rankOrder, .common_name, .about}) AS children`,
      { name }
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: `Taxon "${name}" not found` }, { status: 404 });
    }

    const { center, parents, children } = rows[0];

    // Dedupe nodes by name; build directed (child -> parent) links.
    const nodes = [center, ...parents, ...children];
    const links = [
      ...parents.map((p) => ({ source: center.name, target: p.name })),
      ...children.map((c) => ({ source: c.name, target: center.name })),
    ];

    return NextResponse.json({ nodes, links });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
