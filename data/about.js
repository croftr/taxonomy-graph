// Single source of truth for human-readable node descriptions. The seed applies
// these as an `about` property on each Taxon. Keyed by node name so shared nodes
// (e.g. Canidae) get one consistent description regardless of which lineage they
// came from.
export const about = {
  Life:
    'The root of the tree of life — the Last Universal Common Ancestor (LUCA) from which all cellular organisms descend.',

  // Domains
  Eukaryote:
    'Domain of organisms whose cells have a membrane-bound nucleus and organelles. Includes animals, plants, fungi and protists.',
  Archaea:
    'Domain of single-celled microorganisms that lack a nucleus. Many are extremophiles thriving in hot springs, salt lakes and acidic environments.',

  // Eukaryote / animal lineage (shared by fox & wolf)
  Animalia:
    'The animal kingdom — multicellular eukaryotes that are heterotrophic (consume other organisms) and typically mobile.',
  Chordata:
    'Phylum of animals possessing, at some stage, a notochord, a dorsal nerve cord and pharyngeal slits. Includes all vertebrates.',
  Mammalia:
    'Class of warm-blooded vertebrates with hair or fur, mammary glands that produce milk, and (mostly) live birth.',
  Carnivora:
    'Order of mostly meat-eating mammals with specialised carnassial teeth. Includes cats, dogs, bears and seals.',
  Canidae:
    'The dog family — carnivorans with long muzzles, non-retractable claws and bushy tails. Includes wolves, foxes and domestic dogs.',

  // Red fox branch
  Vulpes:
    "Genus of the 'true foxes' — small to medium canids with flattened skulls, pointed ears and long bushy tails.",
  'Vulpes vulpes':
    'The red fox, the largest and most widespread true fox, found across the Northern Hemisphere and known for its reddish coat.',

  // Grey wolf branch
  Canis:
    'Genus of the larger canids including wolves, coyotes, jackals and the domestic dog.',
  'Canis lupus':
    'The grey wolf, the largest wild member of the dog family and the ancestor of the domestic dog.',

  // Archaea lineage
  Crenarchaeota:
    'A phylum of archaea (modern name Thermoproteota) that includes many heat- and acid-loving extremophiles.',
  Thermoprotei:
    'A class of Crenarchaeota comprising hyperthermophilic archaea that flourish at very high temperatures.',
  Sulfolobales:
    'An order of thermoacidophilic archaea that oxidise sulfur for energy and live in hot, acidic environments.',
  Sulfolobaceae:
    'A family within Sulfolobales of sulfur-metabolising archaea adapted to hot springs and volcanic soils.',
  Sulfolobus:
    'A genus of archaea that grows optimally around 80°C and pH 2–3. A widely used model organism in molecular biology.',
  'Sulfolobus acidocaldarius':
    'A thermoacidophilic archaeon isolated from Yellowstone hot springs by Thomas Brock. A classic model extremophile.',
};
