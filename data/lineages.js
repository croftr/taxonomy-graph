import { redFoxLineage } from './red-fox.js';
import { greyWolfLineage } from './grey-wolf.js';
import { sulfolobusLineage } from './sulfolobus.js';

// All organism lineages to seed. Each is an array ordered general -> specific.
// Shared ancestor nodes (e.g. Canidae, Eukaryote) appear in multiple lineages;
// the MERGE-based seed dedupes them so the graph branches rather than duplicates.
// Sulfolobus sits under domain Archaea, forming a second independent root.
export const lineages = [redFoxLineage, greyWolfLineage, sulfolobusLineage];
