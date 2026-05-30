// The single root of the tree of life — the Last Universal Common Ancestor.
// Every domain (Archaea, Eukaryote, and Bacteria once added) is a CHILD_OF this
// node, collapsing the per-domain forest into one connected tree.
//
// It sits above the conventional Linnaean ranks, so it uses a sentinel
// rank "root" with rankOrder -1 (below domain's 0). The rank-flexible schema
// handles this without any special-casing.
export const rootNode = { name: 'Life', rank: 'root', rankOrder: -1 };
