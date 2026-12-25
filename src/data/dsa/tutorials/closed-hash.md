# Closed hashing

**Closed hashing** (open addressing) stores every key inside one flat table: a
collision probes forward for the next free slot, and search replays the same
probe sequence. No chains are allocated, so the whole structure is one array.

## Operations

- **insert** — hash the key to its home slot; on a hit, probe forward until a free slot appears.
- **search** — hash the target, then walk the probe sequence until a match or an empty slot.

```text
insert 12   home 12 % 7 = 5 → slot 5
insert 19   home 19 % 7 = 5 taken → probe slot 6
search 19   home 5 → miss → probe 6 → hit
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(1) average, O(n) worst |
| search | O(1) average, O(n) worst |

## Applications

Caches and sets where memory locality matters and the load factor stays below
one — CPU caches, hash indexes and open-addressed maps like Rust's `HashMap`.