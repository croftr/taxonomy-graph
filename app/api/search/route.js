import { NextResponse } from 'next/server';
import { runQuery } from '@/lib/neo4j';

// GET /api/search?q=mamm
// Case-insensitive partial match on taxon name — powers the graph search box.
export async function GET(request) {
  const q = (request.nextUrl.searchParams.get('q') ?? '').trim();
  if (!q) return NextResponse.json({ results: [] });

  try {
    const rows = await runQuery(
      `MATCH (t:Taxon)
       WHERE toLower(t.name) CONTAINS toLower($q)
       RETURN t.name AS name, t.rank AS rank,
              t.rankOrder AS rankOrder, t.common_name AS common_name,
              t.about AS about
       ORDER BY t.rankOrder, t.name
       LIMIT 10`,
      { q }
    );
    return NextResponse.json({ results: rows });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
