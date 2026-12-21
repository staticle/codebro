Buying the `i`-th fruit (1-indexed) costs `prices[i-1]` and makes the next `i` fruits free. We must acquire every fruit, so the only decisions are when to pay and when to accept a free fruit. The tempting greedy - always buy the cheapest fruit in the free window - is wrong: paying for a fruit that is already free can unlock a longer reward and save coins later. With `n <= 1000`, an `O(n^2)` dynamic program is comfortable. The right state is the next fruit that must be paid for, because everything before it is already acquired.

## Approach

- Define `dfs(i)`, 1-indexed: the minimum coins needed to acquire fruits `i..n` when `i` is the first fruit not yet acquired.
- If `2*i >= n`, buying fruit `i` covers all remaining fruits, so the cost is simply `prices[i-1]`.
- Otherwise we pay `prices[i-1]`, which makes fruits `i+1..2i` free. The next fruit we pay for can be any `j` from `i+1` to `2i+1`: any earlier one is already free but may be bought for its reward, and `2i+1` is the first one that cannot be taken for free. Take the minimum `dfs(j)` over that window.
- Memoize `dfs(i)`; the answer is `dfs(1)`.

```text
dfs(i):                       # fruits i..n still to acquire
    if i * 2 >= n:
        return prices[i - 1]  # buying i covers the rest
    if memo[i] is set:
        return memo[i]
    best = infinity
    for j from i + 1 to i * 2 + 1:
        best = min(best, dfs(j))
    memo[i] = prices[i - 1] + best
    return memo[i]

return dfs(1)
```

In any plan, fruit `i` is not free, so it must be paid for first among the remaining fruits. After that purchase, fruits up to `2i` are acquired; the first fruit paid for afterwards is some `j` in `[i+1, 2i+1]` - paying beyond `2i+1` is impossible without acquiring it, and paying inside the window is optional but allowed. Once `j` is paid for, everything before `j` is acquired, so the rest is exactly `dfs(j)`. Hence the recurrence covers every optimal plan, and by induction on `n - i` it returns the true minimum; the base case is correct because one purchase finishes the array.

## Complexity

- **Time:** `O(n^2)` - `n` states, each scanning up to `2i` transitions.
- **Space:** `O(n)` for the memo.

## Edge cases

- `n = 1`: the base case returns `prices[0]`.
- Paying for a free fruit can be optimal: `[1, 10, 1, 1]` costs 2.
- Equal prices: the reward window still decides.
- The maximum answer is about `10^8`, which fits a 32-bit integer.
