Count subarrays in which `target` appears strictly more than half the time, now with `n` up to `10^5`. The quadratic scan of part I is far too slow, and the majority condition depends on each window's own length, so no single global threshold works either. The fix is to turn the condition into a comparison of prefix sums.

## The key observation

Map every element to `+1` if it equals `target` and `-1` otherwise. A window's `target` count exceeds half its length exactly when the sum of its mapped values is positive. With prefix sums `P[0..n]`, the window `(l, r]` is good iff `P[r] > P[l]` - so the task becomes counting pairs `l < r` with `P[l] < P[r]`, a prefix-count problem a Fenwick tree answers in logarithmic time.

## Approach

1. Build a Fenwick tree (BIT) over the shifted prefix-sum range `[-n, n]`, with offset `n + 1` so indices are positive.
2. Insert the empty prefix `P[0] = 0`.
3. Sweep right: update `s` by `+1` or `-1` per element, add to the answer the number of previously inserted prefix sums strictly less than `s` (a query at `s - 1`), then insert `s`.

```text
tree = BIT of size 2n + 1
s = 0
tree.update(offset(0), 1)      # insert P[0]
ans = 0
for x in nums:
    s += (x == target ? +1 : -1)   # s is now P[i+1]
    ans += tree.query(offset(s - 1))   # count stored P[l] < s
    tree.update(offset(s), 1)
return ans
```

The invariant is that before processing position `i`, the tree holds the multiset of all prefixes `P[0..i]`, and `s` equals `P[i+1]`. Since the window `(l, i+1]` maps to sum `P[i+1] - P[l]`, it is good exactly when `P[l] < P[i+1]`, which the query counts among the stored prefixes. Every good window has a unique right end, so each is counted once - no double counting, no omission.

## Complexity

- **Time:** $O(n \log n)$.
- **Space:** $O(n)$ for the tree.

## Edge cases

- `target` absent: `s` only decreases, the query never fires, and the answer is 0.
- All elements equal `target`: every window is good, giving `n(n+1)/2` - up to about `5 * 10^9`, so the answer needs 64-bit accumulation.
- `n == 1`: the single window is counted iff that element is `target`.
- The offset keeps every Fenwick index in `[1, 2n+1]`; dropping it would index with negatives.