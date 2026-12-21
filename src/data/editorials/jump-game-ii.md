Given an array where `nums[i]` is the maximum forward jump from index `i`, return the minimum number of jumps to reach the last index; the test data guarantees it is reachable. The constraint that matters is $n \le 10^4$: a DP that tries every jump from every position is $O(n^2)$ and still passes, but the array has more structure than that. The naive trap is to think a specific jump choice matters - simulating "always jump as far as possible", or exploring every reachable position one by one.

## The key observation

Positions reachable in at most $k$ jumps form a contiguous prefix $[0, r_k]$. If index `i` is reachable, every index up to `i + nums[i]` is reachable from it, so the set is an interval, and it grows monotonically with $k$. The whole search can therefore be described by one number per layer: the end of the prefix.

## Approach

Scan left to right while maintaining two pointers:

- `last` is the end of the current layer - everything up to it is reachable with `ans` jumps.
- `mx` is the farthest index reachable with one more jump from anywhere in the current layer.

For each `i` from 0 to `n-2`, update `mx = max(mx, i + nums[i])`. When `i == last`, the current layer is exhausted: increment `ans` and set `last = mx`. The loop deliberately stops before `n-1`, so when the frontier already covers the last index no extra jump is counted.

```text
ans = 0, mx = 0, last = 0
for i from 0 to n-2:
    mx = max(mx, i + nums[i])
    if i == last:
        ans += 1
        last = mx
return ans
```

The invariant is: everything up to `last` is reachable within `ans` jumps, and nothing beyond `last` is reachable within `ans` jumps. Processing the layer's indices updates `mx` to exactly the farthest index reachable with `ans + 1` jumps, and by contiguity everything up to `mx` is reachable with that many. Each time `i == last` with `i < n-1`, the end has not been reached yet, so another jump is unavoidable - the increment is forced, not merely sufficient. Hence `ans` is minimal.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per index.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: the loop is empty and 0 jumps are needed.
- Every entry is 1: the layers grow by one and `ans = n - 1`.
- A zero inside the array: it contributes nothing to `mx`, but the layer logic still works as long as the end is reachable.
- Very large jump values: `mx` simply exceeds the end; no clamping is needed.
