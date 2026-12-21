`nums` must be cut into contiguous, non-empty subarrays. A subarray costs $k$ plus the length of its trimmed version - the elements whose value occurs more than once inside that subarray. Minimize the total cost over all splits. With $n \le 1000$ the intended complexity is $O(n^2)$: enumerating splits is exponential, and even a quadratic dynamic program is only fast enough if the importance value of each candidate subarray is maintained incrementally instead of recounted by scanning.

## The key observation

For a fixed left end $i$, extend the window one element at a time and keep `one`, the number of values occurring exactly once in it. When the new value's count becomes 1, `one` grows; when it becomes 2, that value stops being a singleton and `one` shrinks; larger counts change nothing. The trimmed length is then $(j - i + 1) - one$, so each extension costs $O(1)$ expected time with a hash map.

## Approach

Let `f[i]` be the minimum cost of splitting the suffix `nums[i..]`, with `f[n] = 0`. Any split of that suffix has a first subarray `nums[i..j]` costing $k + (j - i + 1) - one(i,j)$, followed by an optimal split of `j + 1`:

$$f[i] = \min_{j \ge i} \left( k + (j - i + 1) - one(i,j) + f[j+1] \right)$$

The reference computes this top-down with memoization: `dfs(i)` scans `j` forward, updating a counter and `one`, and recurses on `j + 1`. The Python version caches with `@cache`, the C++ version in an `f` array.

```text
f[n] = 0
dfs(i):
    if i == n: return 0
    if f[i] is cached: return f[i]
    cnt = empty map, one = 0, best = infinity
    for j from i to n-1:
        cnt[nums[j]] += 1
        if cnt[nums[j]] == 1: one += 1
        else if cnt[nums[j]] == 2: one -= 1
        best = min(best, k + (j - i + 1) - one + dfs(j + 1))
    f[i] = best
    return best
return dfs(0)
```

The importance formula is exact: exactly `one` values appear once in the window, every other element belongs to a value appearing at least twice, and trimming keeps precisely those. The recurrence is optimal by induction on the suffix length - every split has a unique first subarray, so minimizing over `j` with an optimal continuation covers all splits, and `f[n] = 0` is the empty-suffix base. Memoization returns the same value the state would compute from scratch.

## Complexity

- **Time:** $O(n^2)$ expected - $n+1$ states, each scanning $O(n)$ extensions with $O(1)$ hash-map updates.
- **Space:** $O(n)$ for the memo table plus the recursion stack; each active frame also holds a counter for its window, so the whole stack is $O(n^2)$ in the worst case.

## Edge cases

- `n = 1`: one subarray; the single element is a singleton, so the cost is `k`.
- All values distinct: every trimmed subarray is empty; splitting more only adds `k`, so the answer is `k`.
- All values equal: every subarray trims to itself; the answer is `k + n` regardless of the split.
- `k` very large: one subarray is likely optimal, but the DP still compares every option.
- `k = 1`: the DP may prefer many small subarrays.
- Values are bounded by `n - 1` but are only ever used as hash keys, never as indices.
