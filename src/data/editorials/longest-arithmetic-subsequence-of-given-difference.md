Given `arr` (up to $10^5$ elements, values bounded by $10^4$ in magnitude) and an integer `difference`, find the longest subsequence whose consecutive elements differ by exactly `difference`. Order in `arr` must be preserved. The naive DP compares every pair $j < i$, which is $O(n^2)$ - around $10^{10}$ operations at the limit. Sorting first is invalid: a subsequence keeps the original order, and sorting destroys it. A 2D DP over (index, value) is also overkill.

## Approach

Because the predecessor of a value `x` is always exactly `x - difference`, one hash map suffices. Keep `f[x]` = the best length of a valid subsequence ending in value `x` among the elements processed so far. Scan left to right; for each `x`, set `f[x] = f[x - difference] + 1` (a missing key counts as 0, giving the singleton), and track the maximum.

- Initialize an empty map and `ans = 0`.
- For each `x` in order: `f[x] = f.get(x - difference, 0) + 1`; `ans = max(ans, f[x])`.
- Return `ans`.

```text
f = empty map
ans = 0
for x in arr:
    f[x] = f.get(x - difference, 0) + 1
    ans = max(ans, f[x])
return ans
```

Invariant: after processing a prefix, `f[x]` is the length of the longest valid subsequence of that prefix ending in value `x`. For the new element `x`, any valid subsequence ending here is either `[x]` alone or the best subsequence ending at `x - difference` in the earlier prefix with `x` appended - and that earlier best is exactly `f[x - difference]`, because the map was filled before `x` was processed, so order is respected. Overwriting `f[x]` loses nothing: `f[x - difference]` never decreases, so the new candidate is at least as long as any previous `f[x]`, which came from the same recurrence at an earlier time. The answer is the maximum over all endings.

## Complexity

- **Time:** `O(n)` expected - one map lookup and insert per element.
- **Space:** `O(n)` for the map, with at most one entry per distinct value; the bounded value range caps it at $2 \cdot 10^4 + 1$ entries.

## Edge cases

- `difference == 0`: every occurrence of a value extends the previous one, correctly counting duplicates, since equal adjacent values form a valid subsequence.
- Negative `difference`: the predecessor is a larger value looked up among earlier elements; nothing changes.
- No chain: every element starts at 1, so the answer is 1.
- `n == 1`: 1.
- Duplicates: with a nonzero difference an equal value starts a fresh chain; with difference 0 it continues the run.
- Negative values: hash keys handle them like any other.
