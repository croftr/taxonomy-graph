// The Red Fox lineage, ordered from most general (domain) to most specific (species).
// rankOrder gives ranks an explicit numeric ordering the string can't express,
// so we can sort / filter ("everything at or below class") cheaply later.
export const redFoxLineage = [
  { name: 'Eukaryote', rank: 'domain',  rankOrder: 0 },
  { name: 'Animalia',  rank: 'kingdom', rankOrder: 1 },
  { name: 'Chordata',  rank: 'phylum',  rankOrder: 2 },
  { name: 'Mammalia',  rank: 'class',   rankOrder: 3 },
  { name: 'Carnivora', rank: 'order',   rankOrder: 4 },
  { name: 'Canidae',   rank: 'family',  rankOrder: 5 },
  { name: 'Vulpes',    rank: 'genus',   rankOrder: 6 },
  { name: 'Vulpes vulpes', rank: 'species', rankOrder: 7, common_name: 'Red Fox' },
];
