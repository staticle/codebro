# Closed hashing, bucketed

UBC's `ClosedHashBucket` page mixes open addressing with bucketing: the table
is **40 slots** arranged as **11 buckets of 3 slots** plus a **7-slot overflow
area**. A key hashes to a bucket (`value % 11`) and scans its own 3 slots
first; if all 3 are taken, the scan continues into the overflow area.

## Controls

- **Values** — `Insert values` reads them all in order; `Find value` and
  `Delete value` read the first one against the live table.

## Operations

- **insert** — hash to the home bucket, scan its slots, then the overflow area, and take the first free (or deleted) slot.
- **find** — scan the home bucket, then overflow; stop at the target or at the first truly empty slot.
- **delete** — find the slot, then mark it deleted so scans walk past it.

```text
insert 42   42 % 11 = 9 → bucket 9 owns slots 27–29 → slot 27
insert 12   12 % 11 = 1 → bucket 1 owns slots 3–5  → slot 3
find 12     scan slots 3–5 → hit at 3
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(1) average |
| search | O(1) average |
| delete | O(1) average |

## Applications

Hash tables that want bounded per-bucket scans without full-table probing —
the bucket caps the common case and the overflow area absorbs the tail. The
same shape appears in fixed-width index blocks and cache-set layouts.