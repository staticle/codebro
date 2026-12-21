You may start at any index and jump at most `d` positions, but a jump from `i` to `j` is legal only when `arr[i]` is strictly greater than `arr[j]` and also strictly greater than every value between them. The question is how many indices one path can visit. With `n <= 1000`, an $O(n^2)$ search is acceptable; the naive traps are a greedy rule such as "always jump to the tallest reachable index" - which fails at a local peak with a taller wall behind it - and an exponential enumeration of paths.

## The key observation

Every legal jump goes strictly downhill, so the graph of indices has no cycles. The best path starting at `i` is one plus the best path among its legal neighbors, and memoizing that value turns the search into a longest-path computation on a DAG.

## Approach

Define `dfs(i)` as the maximum number of indices visitable starting at `i`. Scan left from `i - 1` and right from `i + 1`. Stop a scan when the distance exceeds `d` or when `arr[j] >= arr[i]`: such a `j` is not a legal landing, and it also blocks every index farther away, since the jump would have to cross it. For every remaining `j`, `arr[j] < arr[i]` and all intermediate values are smaller too (they were passed during the scan), so `j` is a legal neighbor and `dfs(j)` is available from the cache. The answer is the maximum of `dfs(i)` over all starting indices.

```text
dfs(i):
    if cached: return cache[i]
    best = 1
    for j from i-1 down to 0:
        if i - j > d or arr[j] >= arr[i]: break
        best = max(best, 1 + dfs(j))
    for j from i+1 to n-1:
        if j - i > d or arr[j] >= arr[i]: break
        best = max(best, 1 + dfs(j))
    cache[i] = best
    return best

answer = max(dfs(i) for i in 0..n-1)
```

By induction on `arr[i]`, every recursive call goes to a strictly smaller value, so it is computed before it is needed and the cache never holds a partial result. During a scan, indices before the break satisfy both the distance and height conditions, so each legal neighbor is considered. The break is sound: if `arr[j] >= arr[i]`, `j` cannot be landed on, and any farther index `k` would require `arr[i] > arr[j]`, which is false. Hence `dfs(i)` equals the longest path from `i`, and the maximum over all starts is the answer.

## Complexity

- **Time:** $O(n^2)$ - each `dfs` scans at most `2d` indices and is evaluated once; since $d \le n$ the worst case is quadratic.
- **Space:** $O(n)$ for the cache plus $O(n)$ recursion depth.

## Edge cases

- `n = 1`: the single index gives 1.
- All values equal: no jump is legal, answer 1.
- Strictly decreasing with `d = 1`: every index is reachable, answer `n`.
- `d >= n`: distance never blocks, only taller walls do.
- Plateaus: equal neighbors block each other.
