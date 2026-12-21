Now the three deletion choices exist - first two, last two, or first and last - and all operations must share one score. With `n` up to `2000`, trying every deletion sequence is exponential and a greedy choice can be wrong, but the state left after any sequence is always a contiguous interval. That suggests memoizing on the interval. The trap is deciding the score per operation instead of committing to it up front.

## The key observation

The score of every operation is fixed by the very first deletion, and the first deletion has only three shapes: `nums[0] + nums[1]`, `nums[0] + nums[-1]`, or `nums[-1] + nums[-2]`. So run the same interval search three times, once per candidate score, and keep the best.

## Approach

- `dfs(i, j, s)` = maximum number of operations with score `s` on `nums[i..j]`.
- If fewer than two elements remain, return `0`.
- Try each of the three deletions; if its sum equals `s`, take `1 + dfs(...)` on the smaller interval, and keep the maximum.
- Memoize on `(i, j, s)`; the three top-level calls share the cache.
- The answer is one operation (the first) plus the best of the three searches started from the matching smaller interval.

```text
memo = {}
dfs(i, j, s):
    if j - i < 1: return 0
    if (i, j, s) in memo: return memo[(i, j, s)]
    best = 0
    if nums[i] + nums[i + 1] == s: best = max(best, 1 + dfs(i + 2, j, s))
    if nums[i] + nums[j] == s:     best = max(best, 1 + dfs(i + 1, j - 1, s))
    if nums[j - 1] + nums[j] == s: best = max(best, 1 + dfs(i, j - 2, s))
    memo[(i, j, s)] = best
    return best

n = len(nums)
return 1 + max(
    dfs(2, n - 1, nums[0] + nums[1]),
    dfs(0, n - 3, nums[-1] + nums[-2]),
    dfs(1, n - 2, nums[0] + nums[-1]),
)
```

By induction on the interval length, `dfs(i, j, s)` is optimal: any non-empty optimal sequence on `nums[i..j]` deletes one of the three allowed pairs first, that pair must sum to `s`, and the rest is an optimal sequence on the resulting interval - all of which the recurrence considers. The three initial calls correspond exactly to the three possible first deletions, each already counted by the leading `1`, so their maximum is the global answer. Memoization is safe because the value depends only on the interval and the fixed score, and each state is computed once.

## Complexity

- **Time:** `O(n^2)` states per score and `O(1)` work per state, so `O(n^2)` overall.
- **Space:** `O(n^2)` for the memo table, plus `O(n)` recursion depth.

## Edge cases

- `n == 2`: the three recursive calls get empty ranges and the answer is `1`.
- All elements equal: every deletion has the same score, answer `n // 2`.
- Odd `n`: one element always remains at the end.
- The first and last pair can equal neither of the other two sums, so each of the three candidates is genuinely needed.
- Intervals reached from different first moves can coincide; keying the memo by score avoids mixing them.
