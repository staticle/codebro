# Compressed (radix) trie

A **compressed trie** (radix tree, PATRICIA tree) collapses chains of
single-child nodes into one node with a multi-character label. Prefix lookups
stay proportional to word length, but the node count drops to roughly the
number of stored words.

## Controls

- **Words** — `Insert words` reads them all in order; `Search prefix` takes the
  first word as the prefix to match, and `Remove word` unlinks the first typed
  word the tree actually holds. A blank field falls back to cat car dog.

## Operations

- **insert** — insert like a trie, then merge any node that has exactly one
  child and no word-end mark into its child, concatenating labels. Inserting
  "car" after "cat" turns the chain c → a into one node "ca" branching to t
  and r.
- **search prefix** — match the prefix against node labels; a shared prefix
  resolves in a single hop instead of one node per character.
- **remove** — unmark the word-end, then re-merge any label that lost its
  branch: after the removal, a node left with a single child folds its label
  back onto that child, the inverse of the insert-time merge — the step that
  makes radix trees distinctive.

```text
trie:      root → c → a → t*          radix:   root → "ca" → t*
                        → r*                                   → r*
           root → d → o → g*                 root → "dog"*
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(m) |
| search | O(m) |
| memory | fewer nodes than a trie |

m is the word length; the win is structural — fewer nodes, shorter paths
through shared prefixes.

## Applications

Routing tables (longest-prefix match), IP and URL stores, and compact
dictionary structures where trie node overhead dominates.