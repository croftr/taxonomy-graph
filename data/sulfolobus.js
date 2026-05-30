// Sulfolobus acidocaldarius — a famous thermoacidophilic archaeon (grows at
// ~80°C and pH 2–3; a classic model organism isolated from Yellowstone hot
// springs by Thomas Brock). It belongs to domain ARCHAEA, so it shares no
// ancestors with the Eukaryote tree and forms an independent root.
//
// Note: Archaea has no universally accepted KINGDOM rank, so this lineage
// deliberately omits it — rankOrder jumps 0 → 2. That gap is fine: rank is a
// property, not a rigid level, which is exactly why the schema is rank-flexible.
export const sulfolobusLineage = [
  { name: 'Archaea',        rank: 'domain',  rankOrder: 0 },
  { name: 'Crenarchaeota',  rank: 'phylum',  rankOrder: 2 }, // modern synonym: Thermoproteota
  { name: 'Thermoprotei',   rank: 'class',   rankOrder: 3 },
  { name: 'Sulfolobales',   rank: 'order',   rankOrder: 4 },
  { name: 'Sulfolobaceae',  rank: 'family',  rankOrder: 5 },
  { name: 'Sulfolobus',     rank: 'genus',   rankOrder: 6 },
  { name: 'Sulfolobus acidocaldarius', rank: 'species', rankOrder: 7 },
];
