import { NextResponse } from 'next/server';
import { runQuery } from '@/lib/neo4j';

// GET /api/lineage?name=Vulpes%20vulpes
// Returns the full ancestry path for a taxon, ordered species -> domain.
// This is the canonical "trace an organism to its domain" query, and it shows
// off why a graph wins here: one variable-length traversal, no recursive joins.
export async function GET(request) {
  const name = request.nextUrl.searchParams.get('name') ?? 'Vulpes vulpes';

  try {
    const rows = await runQuery(
      `MATCH path = (start:Taxon {name: $name})-[:CHILD_OF*0..]->(ancestor:Taxon)
       RETURN ancestor.name AS name,
              ancestor.rank AS rank,
              ancestor.rankOrder AS rankOrder,
              ancestor.common_name AS common_name
       ORDER BY ancestor.rankOrder DESC`,
      { name }
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: `Taxon "${name}" not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({ name, lineage: rows });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
