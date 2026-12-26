# Open hashing

**Open hashing** (separate chaining) resolves collisions by keeping a chain of
entries in each bucket: a key hashes to a bucket, and every key that lands there
is appended to that bucket's chain. The table never fills up completely, so the
only cost driver is the chain length.

## Controls

- **Hash** — the key source, mirroring UBC's radio: **Hash Integer** reads the
  values box and buckets by `key % 7`; **Hash Strings** reads the **Words**
  field instead (space- or comma-separated, up to 12 words).
- **Values** — the keys in integer mode; `Insert values` reads them all in
  order, `Search value` and `Delete value` read the first one.
- **Words** — the keys in string mode, same operations.

UBC hashes a word with a rolling hash: characters are folded in right-to-left,
each adding its low byte to the accumulator, which then shifts left one hex
digit (×16, mod 2³²) with the top nibble folded back ELF-style once it passes
2²⁸. The 32-bit result is taken modulo the table size.

## Operations

- **insert** — hash the key to a bucket and append it to the bucket chain.
- **search** — hash the target, then walk the chain comparing keys in order.
- **delete** — hash the target to its bucket, walk the chain to it, unlink it
  and close the chain up.

```text
insert 12   bucket 12 % 7 = 5: [12]
insert 19   bucket 19 % 7 = 5: [12, 19]
search 19   bucket 5 → 12 no → 19 yes
delete 19   bucket 5 → unlink 19 → [12]
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(1 + α) average, O(n) worst |
| search | O(1 + α) average, O(n) worst |
| delete | O(1 + α) average, O(n) worst |

## Applications

Symbol tables where keys arrive in unknown order — language interpreter
environments, deduplication caches and any map that must tolerate load factor
above one.