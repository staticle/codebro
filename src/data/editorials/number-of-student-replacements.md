You are given `ranks`, where `ranks[i]` is the rank of the `i`-th arriving student and a lower number is better. The first student is selected by default; every later arrival with a strictly better rank replaces the selection, and you must count the replacements. With `ranks.length` up to `10^5`, the trap is overbuilding - sorting, a monotonic stack, or a prefix-minimum array all solve it, but the count only depends on comparing each arrival against the current best.

## The key observation

The selected rank after any prefix is exactly the minimum of that prefix, and a replacement happens precisely when an arrival beats the running minimum. So one scan that tracks the current best rank and counts strict improvements is the whole algorithm.

## Approach

- Initialize `ans = 0` and `cur = ranks[0]` (the default selection).
- For each rank `x` in `ranks`:
  - If `x < cur`, a replacement occurred: set `cur = x` and increment `ans`.
- Return `ans`.

```text
ans = 0
cur = ranks[0]
for x in ranks:
    if x < cur:
        cur = x
        ans += 1
return ans
```

The invariant is that `cur` equals the minimum of the ranks seen so far, and `ans` counts the arrivals that strictly decreased that minimum after the first student. The loop is harmless over `ranks[0]` because `ranks[0] < ranks[0]` is false, so the default selection is never counted as a replacement; ties fail the strict comparison and correctly produce no replacement. Every replacement sets a new prefix minimum, and conversely each prefix minimum beyond the first element was set by some arrival, so the count is exact.

## Complexity

- **Time:** `O(n)` - a single pass over `n` ranks with constant work per element.
- **Space:** `O(1)` beyond the input.

## Edge cases

- A single student: no later arrival exists, so the answer is `0`.
- All ranks equal: no strict improvement ever occurs, answer `0`.
- Strictly decreasing ranks: every arrival replaces, answer `n - 1`.
- Strictly increasing ranks: the first student is never beaten, answer `0`.
- Equal to the current best: not better, so no replacement (as in `[2, 2, 3]`).
- Rank `1` anywhere: the best possible value, ending all further replacements.