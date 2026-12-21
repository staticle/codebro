Fruits are 1-indexed; buying fruit `i` for `prices[i]` also grants the next `i` fruits free, and a free fruit may still be bought to unlock its own offer. Acquire everything as cheaply as possible. With `n` up to `10^5`, the easy-version `O(n^2)` DP is too slow, and the naive trap is a greedy that always buys the cheapest reachable fruit - it misses cases like `[3,1,2]`, where buying the already-free second fruit for 1 is optimal. The DP is right; its transition is a sliding-window minimum.

## Approach

Let `dp[i]` be the minimum cost to acquire fruits `i..n` when nothing before `i` matters, with `dp[n+1] = 0`. Buying `i` makes `i+1..2i` free, so the next fruit that is bought can be anywhere in `[i+1, 2i+1]` - buying a free fruit is allowed and can extend coverage - giving $dp[i] = prices[i] + \min_{i+1 \le j \le 2i+1} dp[j]$.

When `2i >= n`, buying `i` covers everything remaining, so `dp[i] = prices[i]`; that is exactly `i > (n-1)/2`, which is when the reference skips the transition. Process `i` from `n` down to 1 and keep a monotonic deque of candidate `j` values with increasing `dp`: the front is the minimum, `j > 2i+1` is evicted from the front as the bound shrinks, and a new `i` pops larger-or-equal values from the back because it expires later. The answer is `dp[1]`.

```text
q = empty deque
for i = n down to 1:
    while q is not empty and q.front > 2i + 1:
        q.pop_front()
    if i <= (n - 1) / 2:
        prices[i] += prices[q.front]
    while q is not empty and prices[q.back] >= prices[i]:
        q.pop_back()
    q.push_back(i)
return prices[1]
```

The reference stores `dp` directly in `prices`: `prices[j]` is `dp[j]` once `j` has been processed. The deque invariant is that it lists indices with `dp` increasing from front to back, all inside the current window. Indices larger than `2i+1` are invalid for `i` and every smaller `i`, so removing them from the front is permanent; a popped-from-back index has a larger index and no smaller `dp` than `i`, so it can never be the minimum again. Thus the front is exactly the window minimum, and the recurrence follows.

## Complexity

- **Time:** `O(n)` - each index enters and leaves the deque once.
- **Space:** `O(n)` for the deque.

## Edge cases

- `n = 1`: buy the only fruit; the loop pushes 1 and skips the transition.
- Buying a free fruit can win: `[3,1,2]` costs 4.
- `2i >= n`: one purchase covers the rest, so no further DP is needed.
- The C++ reference returns `int`; an optimal path pays for at most `O(log n)` purchases because each doubles coverage, so the total stays small.
- Prices are positive, so an index with a worse value than a later-expiring one is safely dropped from the deque.
