One operation picks two distinct indices `i, j` and any integer `delta`, then sets `source[j] = delta` and `source[i] = source[i] + source[j] - delta`, using the old values. We may repeat it any number of times, including zero, and must decide whether `source` can become `target`. The naive traps are simulating operations or suspecting that order and intermediate values matter; in fact one invariant, the total sum, decides everything, and the interesting part is why it is also sufficient.

## The key observation

The total sum never changes: the two touched entries go from `a + b` to `(a + b - delta) + delta = a + b`. So equal sums are necessary. They are also sufficient when `n >= 2`, because `delta` is arbitrary: entries can be overwritten one at a time while the resulting imbalance is dumped into a single "bank" index.

## Approach

First compare `sum(source)` with `sum(target)` and return false if they differ. For the sufficiency argument, keep index 0 as the bank. For `j = n-1` down to `1`, apply the operation with `i = 0`, `j = j`, and `delta = target[j]`: index `j` becomes `target[j]`, while the bank becomes `source[0] + source[j] - target[j]`, preserving the total. After all `n-1` steps the bank equals `target[0]`, because the total is unchanged and every other entry already matches.

```text
return sum(source) == sum(target)
```

If the sums differ, no sequence works, since the operation preserves the sum. If they are equal, the construction reaches `target` in `n-1` operations: each step is legal because `i = 0` and `j >= 1` are distinct, and `delta` may be any integer, including negative or very large ones. The operation is also harmless when an entry already matches - setting `delta = target[j]` keeps it correct and leaves the bank unchanged. Thus the single comparison is both necessary and sufficient.

## Complexity

- **Time:** `O(n)` to sum both arrays.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n = 2`: the bank is the only other index, and one operation suffices.
- Already equal arrays: zero operations; the sum check returns true.
- Equal sums but different multisets, e.g. `[1,2]` to `[3,0]`: still reachable.
- Different sums: false.
- Negative values and deltas: allowed, and the construction uses them freely.
- Large values: the sum can exceed 32 bits (`n * 10^9`), so accumulate in 64 bits in typed languages.
- Distinct indices are required, which is exactly why the construction needs `n >= 2`.
