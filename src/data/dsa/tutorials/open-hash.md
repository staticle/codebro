# Open hashing

**Open hashing** (separate chaining) resolves collisions by keeping a chain of
entries in each bucket: a key hashes to a bucket, and every key that lands there
is appended to that bucket's chain. The table never fills up completely, so the
only cost driver is the chain length.

## Controls

- **Values** — `Insert values` reads them all in order; `Search value` and
  `Delete value` read the first one against the live table.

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