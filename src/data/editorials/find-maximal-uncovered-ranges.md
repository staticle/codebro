Given the length `n` of an array and a list of inclusive index ranges that may overlap, return every maximal stretch of indices that no range covers, sorted by start. Here `n` can be `10^9` while the number of ranges is up to `10^6`, so anything that walks the array cell by cell is out - the answer must be computed from the ranges alone. The other trap is treating each range independently: overlapping ranges merge, and a gap between two pieces of a merged range is not a maximal uncovered range.

## The key observation

The covered cells form a union of intervals. If the ranges are sorted by start, a sweep can maintain `last`, the rightmost covered index seen so far. A gap exists exactly when the next range starts after `last + 1`, and because every later range starts even further right, that gap can never be covered later - it is maximal. After the sweep, anything past `last` up to `n - 1` is also uncovered.

## Approach

Sort `ranges`. Start with `last = -1`, meaning nothing is covered. For each `[l, r]`, if `l > last + 1` emit `[last + 1, l - 1]`; then set `last = max(last, r)` - the `max` is what absorbs nested and overlapping ranges. Finally, if `last + 1 < n` emit `[last + 1, n - 1]`.

```text
sort ranges by start
last = -1
ans = []
for [l, r] in ranges:
    if l > last + 1: ans.append([last + 1, l - 1])
    last = max(last, r)
if last + 1 < n: ans.append([last + 1, n - 1])
return ans
```

The invariant after processing a prefix of the sorted ranges is that `[0, last]` is fully covered by those ranges and `last` is the rightmost covered cell. Before consuming `[l, r]`, every unprocessed range starts at or after `l`, so none can cover `last + 1 .. l - 1`; that interval is uncovered and maximal. Emitting it and extending `last` restores the invariant. The final check handles the suffix, and since gaps are emitted left to right the output is already sorted.

## Complexity

- **Time:** `O(R log R)` for sorting, plus `O(R)` for the sweep.
- **Space:** `O(1)` extra beyond the output and the sort's own storage.

## Edge cases

- `ranges` empty: the whole `[0, n-1]` is uncovered.
- Ranges cover everything: empty answer.
- A range starting at `0` or ending at `n-1`: no leading or trailing gap.
- Fully nested ranges (`[1, 5]` then `[2, 3]`): `max` keeps `last = 5`.
- Single-cell gaps are emitted as `[x, x]`.
- `n = 1`: either `[]` or `[[0, 0]]`.
