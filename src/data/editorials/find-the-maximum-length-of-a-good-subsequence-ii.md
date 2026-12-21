Same task as version I - longest subsequence with at most `k` adjacent changes - but now `n` is up to `5000` and `k` up to `50`. The `O(n^2 k)` DP from the easy version is about `1.25 * 10^9` transitions, too slow. The fix is to stop scanning all predecessors `j` and instead precompute, for each budget, the two best subsequence lengths with distinct ending values.

## The key observation

When extending with `nums[i] = x`, the predecessor only matters through its last value: the best same-value predecessor is the best sequence ending in `x`, and the best different-value predecessor is the best sequence overall whose last value is not `x`. If we keep the best and second-best lengths tagged by their ending value, one of those two entries always answers the "different from `x`" query in constant time.

## Approach

- `mp[h][v]`: best length of a good subsequence ending with value `v` using at most `h` changes.
- `g[h]`: the best entry `(value, length)` and the second-best entry with a different value.
- For each `x` and each `h`:
  - start from `mp[h][x]`;
  - if `h > 0`, compare with the best entry for `h - 1`, using the second entry when the best is tagged `x`;
  - add `1` for the current element.
- Update `mp[h][x]`, insert the result into the top two of `g[h]`, and track the global maximum.

```text
mp[h] = map value -> best length
g[h] = (bestVal, best, second)
ans = 0
for x in nums:
    for h in 0 .. k:
        cur = mp[h][x]
        if h > 0:
            if g[h-1].bestVal == x: cur = max(cur, g[h-1].second)
            else: cur = max(cur, g[h-1].best)
        cur += 1
        mp[h][x] = max(mp[h][x], cur)
        insert (x, cur) into the top two of g[h] with distinct values
        ans = max(ans, cur)
return ans
```

The invariant is that after processing a prefix, `mp[h][v]` and `g[h]` describe the best lengths among all good subsequences ending in that prefix, for each value and globally. For a fixed `i`, every predecessor of `nums[i]` falls into one of two classes: same last value, covered by `mp[h][x]`, or a different last value, covered by the best `g[h-1]` entry whose tag is not `x` - the second entry when the first is tagged `x`. So the computed `cur` is exactly the optimal `f[i][h]` from the quadratic recurrence, and inserting it back maintains the invariant. Since `g[h]` keeps two entries with distinct values, a candidate tagged `x` can never be wrongly reused for the "different" case, even though entries from the current element are already inserted when handling the next budget.

## Complexity

- **Time:** `O(n k)` - constant work per `(i, h)`.
- **Space:** `O(n k)` in the worst case for the per-budget maps, plus `O(k)` for the top-two table.

## Edge cases

- `k = 0`: only the map lookup is used, giving the longest run of equal values.
- All values distinct: each step changes value, answer `min(n, k + 1)`.
- `k >= n - 1`: the whole array qualifies, answer `n`.
- `n = 1`: answer `1`.
- Many duplicates: the map keeps the best per value and the top-two table keeps distinct-value alternatives, so neither is confused by repeats.
