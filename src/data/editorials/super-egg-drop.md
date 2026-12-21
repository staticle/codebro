With `k` eggs and `n` floors there is an unknown threshold `f`: eggs dropped above it break, at or below it survive. Return the minimum number of drops that guarantees finding `f`. The limits `k <= 100`, `n <= 10^4` rule out the obvious `O(k n^2)` DP - trying every floor for every floor/egg state is about 10^10 transitions - and plain binary search is wrong because a broken egg is gone, so worst-case cost is not balanced by halving floors alone.

## The key observation

Let `f(i, j)` be the minimum worst-case drops for `i` floors and `j` eggs. Dropping at floor `x` leaves `x - 1` floors below with `j - 1` eggs if it breaks, or `i - x` floors above with `j` eggs if it survives. The adversary picks the worse outcome, so

`f(i, j) = 1 + min over x of max(f(x - 1, j - 1), f(i - x, j))`.

The first term is non-decreasing in `x` and the second is non-increasing, so the maximum is V-shaped and its minimum sits at the crossing - which a binary search can find instead of scanning every floor.

## Approach

- Base cases: no floors needs `0` drops; one egg needs `i` drops (test from the bottom up).
- Binary search `x` in `[1, i]` for the largest `x` with `f(x - 1, j - 1) <= f(i - x, j)`.
- Evaluate `max(f(x - 1, j - 1), f(i - x, j)) + 1` at that `x` and memoize it.

```text
solve(i, j):                 # i floors, j eggs
    if i < 1: return 0
    if j == 1: return i
    if (i, j) memoized: return it
    l, r = 1, i
    while l < r:
        mid = (l + r + 1) // 2
        if solve(mid - 1, j - 1) <= solve(i - mid, j): l = mid
        else: r = mid - 1
    memo[(i, j)] = max(solve(l - 1, j - 1), solve(i - l, j)) + 1
    return memo[(i, j)]
return solve(n, k)
```

Correctness is by induction on the state size. The recurrence examines the first drop `x`: whatever happens, the remaining problem is one of the two smaller states, `max` covers the adversary's choice and `min` covers ours. Both base cases are exact - with one egg the only safe strategy is to climb from the bottom. Because one branch only grows and the other only shrinks as `x` increases, the binary search locates the crossing where the two are balanced, and evaluating it gives the optimum. Memoization returns the same exact value for repeated states.

## Complexity

- **Time:** `O(k n log n)` - `O(k n)` states, each binary search costing `O(log n)`.
- **Space:** `O(k n)` for the memo table plus recursion depth.

## Edge cases

- `k = 1`: the answer is `n`, a linear scan from the bottom.
- `n = 1`: one drop with any egg.
- More eggs than floors: the DP still works and never needs a special case.
- `k` large enough for binary search: the DP returns the true optimum without assuming that strategy.
- `i = 0` appears constantly as an empty branch and returns `0`.
