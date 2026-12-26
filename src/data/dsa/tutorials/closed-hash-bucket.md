# Closed hashing, bucketed

UBC's `ClosedHashBucket` page mixes open addressing with bucketing: the table
is **40 slots** arranged as **11 buckets of 3 slots** plus a **7-slot overflow
area**. A key hashes to a bucket (`value % 11`) and scans its own 3 slots
first; if all 3 are taken, the scan continues into the overflow area.

## Controls

- **Hash** — the key source, mirroring UBC's radio: **Hash Integer** reads the
  values box and buckets by `key % 11`; **Hash Strings** reads the **Words**
  field instead (space- or comma-separated, up to 12 words).
- **Values** — the keys in integer mode; `Insert values` reads them all in
  order, `Find value` and `Delete value` read the first one.
- **Words** — the keys in string mode, same operations.

UBC hashes a word with a rolling hash: characters are folded in right-to-left,
each adding its low byte to the accumulator, which then shifts left one hex
digit (×16, mod 2³²) with the top nibble folded back ELF-style once it passes
2²⁸. The 32-bit result is taken modulo the number of buckets.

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