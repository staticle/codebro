# Closed hashing

**Closed hashing** (open addressing) stores every key inside one flat table: a
collision probes forward for the next free slot, and search replays the same
probe sequence. No chains are allocated, so the whole structure is one array.

## Controls

- **Hash** — the key source, mirroring UBC's radio: **Hash Integer** reads the
  values box and homes keys by `key % 10`; **Hash Strings** reads the **Words**
  field instead (space- or comma-separated, up to 12 words).
- **Values** — the keys in integer mode; `Insert values` reads them all in
  order, `Search value` and `Delete value` read the first one.
- **Words** — the keys in string mode, same operations.

UBC hashes a word with a rolling hash: characters are folded in right-to-left,
each adding its low byte to the accumulator, which then shifts left one hex
digit (×16, mod 2³²) with the top nibble folded back ELF-style once it passes
2²⁸. The 32-bit result is taken modulo the table size.

The probe sequence is chosen per operation, not by a toggle: the two extra
insert operations below drive quadratic and double hashing against the same
table.

## Operations

- **insert** — hash the key to its home slot; on a hit, probe forward until a free slot appears.
- **search** — hash the target, then walk the same probe sequence until a match or an empty slot.
- **delete** — probe to the key like a search, then mark the slot deleted (a tombstone): probes walk past it, but a later insert may reuse it.
- **insert (quadratic probing)** — probe `(home + i * i) % 10` instead of stepping one slot at a time.
- **insert (double hashing)** — take the step size from a second hash, `(home + i * (7 - v % 7)) % 10`.

```text
insert 12   home 12 % 10 = 2 → slot 2
insert 22   home 22 % 10 = 2 taken → probe slot 3
insert 32   home 32 % 10 = 2 taken → probe 3 taken → probe slot 4
search 32   home 2 → miss → probe 3 → probe 4 → hit
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(1) average, O(n) worst |
| insert (quadratic) | O(1) average |
| insert (double hashing) | O(1) average |
| search | O(1) average, O(n) worst |
| delete | O(1) average, O(n) worst |

## Applications

Caches and sets where memory locality matters and the load factor stays below
one — CPU caches, hash indexes and open-addressed maps like Rust's `HashMap`.