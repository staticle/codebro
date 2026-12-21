Given `nums` and `k`, decide whether there are two adjacent length-`k` subarrays - starting at `a` and `a + k` - that are both strictly increasing. With `n <= 100` a direct double check is fine, but the reference does it in one pass over maximal increasing runs; the trap is to test windows independently and lose the adjacency requirement, or to use a non-strict comparison.

## Approach

Split `nums` into maximal strictly increasing runs, tracking `pre` (previous run length) and `cur` (current run length). A run ends at `i` when `i == n-1` or `nums[i] >= nums[i+1]`. Two adjacent increasing windows can then only be of one of two kinds:

- both inside one run: needs `2k <= cur`, i.e. `cur // 2 >= k`;
- straddling a boundary: the first is the last `k` elements of the previous run and the second the first `k` of the current one, needing `min(pre, cur) >= k`.

Keep `mx = max(mx, cur // 2, min(pre, cur))` at every run end and return `mx >= k`.

```text
mx = pre = cur = 0
for i in 0..n-1:
    cur += 1
    if i == n-1 or nums[i] >= nums[i+1]:
        mx = max(mx, cur // 2, min(pre, cur))
        pre = cur
        cur = 0
return mx >= k
```

The invariant: when a run closes, `cur` is its full length and `pre` is the length of the run just before it, so the two expressions exactly characterise the best `k` supported around that boundary. Every adjacent pair of windows lies entirely in one run or crosses exactly one boundary - an increasing window cannot span a drop - so the maximum over all run ends is the largest feasible `k`; comparing it with the requested `k` is exact.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)`.

## Edge cases

- `k = 1`: any two adjacent single elements qualify, so it returns true whenever `n >= 2`.
- Equal neighbours (`nums[i] >= nums[i+1]`): they break the run - strictness matters.
- Fully increasing array: `cur // 2` covers it.
- Fully decreasing array: only `k = 1` succeeds.
- `2k = n`: exactly one candidate pair, at starts `0` and `k`.
