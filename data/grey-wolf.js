// The Grey Wolf lineage. Identical to the Red Fox from domain down through
// family (Canidae) — it diverges only at the genus (Canis vs. Vulpes).
// Because the seed uses MERGE on name, the shared ancestors are reused, not
// duplicated: the graph branches at Canidae.
export const greyWolfLineage = [
  { name: 'Eukaryote', rank: 'domain',  rankOrder: 0 },
  { name: 'Animalia',  rank: 'kingdom', rankOrder: 1 },
  { name: 'Chordata',  rank: 'phylum',  rankOrder: 2 },
  { name: 'Mammalia',  rank: 'class',   rankOrder: 3 },
  { name: 'Carnivora', rank: 'order',   rankOrder: 4 },
  { name: 'Canidae',   rank: 'family',  rankOrder: 5 },
  { name: 'Canis',     rank: 'genus',   rankOrder: 6 },
  { name: 'Canis lupus', rank: 'species', rankOrder: 7, common_name: 'Grey Wolf' },
];
