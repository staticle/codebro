# Trie

A **trie** (digitally, or prefix tree) stores strings as paths: each edge is
one character and each node marks a prefix. Words sharing a prefix share the
path, so lookup cost depends on word length, not on how many words are stored.

## Controls

- **Words** — `Insert words` reads them all in order; `Search prefix` takes the
  first word as the prefix to walk, and `Remove word` unlinks the first typed
  word the trie actually holds. A blank field falls back to cat car dog.

## Operations

- **insert** — walk (creating nodes as needed) one character at a time, then
  mark the final node as a word end.
- **search prefix** — walk the prefix's characters; landing on a node means
  the prefix exists. A full-word search additionally requires the word-end
  mark.
- **remove** — walk the word, unmark the final node's word-end, then prune the
  dead path: every node left with no word-end of its own and no children is
  dropped, so the trie holds exactly the paths of the surviving words.

```text
insert "cat"   root → c → a → t*
insert "car"   root → c → a → t*
                             → r*
insert "dog"   root → d → o → g*
                (* = word end)
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(m) |
| search | O(m) |
| remove | O(m) |
| prefix search | O(m) |

m is the word (or prefix) length. Memory is the trade-off: a trie stores one
node per prefix, which a compressed radix trie collapses.

## Applications

Autocomplete and typeahead, spell checkers, IP routing longest-prefix matches
and dictionary implementations.