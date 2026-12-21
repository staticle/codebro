For each index `i` of an array `nums` (length up to `10^5`), find the maximum value reachable from `i` by any sequence of jumps, where a forward jump `i -> j` (`j > i`) needs `nums[j] < nums[i]` and a backward jump `i -> j` (`j < i`) needs `nums[j] > nums[i]`. Running a BFS or DFS per index is `O(n^2)` and is the trap; the reachable-set structure is far more rigid than a general graph search suggests.

## The key observation

For any two indices `a < b`, a direct jump exists between them in either direction under exactly one condition: `nums[b] < nums[a]`. Forward `a -> b` requires `nums[b] < nums[a]`; backward `b -> a` requires `nums[a] > nums[b]` - the same test. So reachability is an undirected graph on indices, and connected components are contiguous intervals: if `a` and `b` are directly linked, every index between them links to one of the two (anything smaller than `nums[a]` links to `a`, anything at least as large links to `b`). The answer for `i` is the maximum value in `i`'s component.

## Approach

The reference computes this with prefix maxima and a suffix-minimum scan, right to left:

- `pre_max[i]` is the maximum of `nums[0..i]`.
- Scanning `i` downward with `suf_min` = minimum of `nums[i+1..n-1]`:
  - If `pre_max[i] <= suf_min`, no edge crosses the boundary between `i` and the suffix, so `ans[i] = pre_max[i]`.
  - Otherwise `ans[i] = ans[i + 1]`, because `i` and `i + 1` share a component.

```text
pre_max[i] = max(nums[0..i])
suf_min = +inf
for i from n-1 down to 0:
    ans[i] = (pre_max[i] > suf_min) ? ans[i + 1] : pre_max[i]
    suf_min = min(suf_min, nums[i])
```

Why the two cases are exact. In the first case, an edge `a <= i < b` would need `nums[b] < nums[a] <= pre_max[i] <= suf_min <= nums[b]`, impossible - so the component lives inside the prefix, and the prefix maximum is in it: either it sits at `i`, or at some `p < i` with `nums[p] > nums[i]`, which is a direct edge to `i`. In the second case, let `M = pre_max[i]`, attained at `p <= i`; since `M > suf_min`, some `q > i` has `nums[q] < M`. If `nums[i] = M` then `i -> q` is an edge; if `nums[i] < M` then `p -> i` and `p -> q` are edges, linking `i` and `q`. Either way `i`'s component is the interval containing both `i` and `q`, hence contains `i + 1` - same component, same answer.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(n)` for `pre_max` and `ans`.

## Edge cases

- `n = 1`: `ans = [nums[0]]`; no jumps possible.
- Strictly increasing array: no edges at all, `ans[i] = nums[i]`.
- A large value at index `0` with everything smaller to its right: all indices share one component, answer is that maximum everywhere.
- Equal values: never join components (`nums[b] < nums[a]` is strict), so twins stay separated unless linked through a third index.
- `ans[n - 1]` is always `pre_max[n - 1]` since `suf_min` starts at infinity.