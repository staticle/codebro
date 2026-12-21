`nums` has up to 10^5 entries. Starting at index 0, hop to increasing indices until reaching the last one; a hop `i -> j` scores `(j - i) * nums[j]`. Maximize the total. The obvious DP - `dp[j] = max over i < j of dp[i] + (j - i) * nums[j]` - is O(n^2) and too slow at 10^5. The trap is assuming every index should be visited: inserting a stop at a small value between two large ones can only lose points, because the distance you give up is paid at the small value.

## The key observation

Fix a path with stops `p_0 = 0 < p_1 < ... < p_t = n-1`. Expanding the score, every index `q` between two consecutive stops is multiplied by the value of the stop that ends its segment:

`score = sum over q = 1..n-1 of nums[next(q)]`, where `next(q)` is the first stop at or after `q`.

Since `next(q) >= q`, each term is at most the suffix maximum `M(q) = max over r >= q of nums[r]`, so no path beats `sum M(q)`. Stopping exactly at the strict suffix maxima attains it: for every `q` the first such stop is the rightmost occurrence of `M(q)`, so the paid value is exactly `M(q)` for every `q` simultaneously.

## Approach

The strict suffix maxima are computed in one left-to-right pass with a monotonic stack: pop indices whose value is at most the current value (a later, at least as large value makes them useless), then push the current index. What remains, in increasing index order, is exactly the set of indices larger than everything to their right. Walk that stack accumulating `nums[j] * (j - prev)`.

```text
stk = []
for i, x in enumerate(nums):
    while stk is not empty and nums[stk.top] <= x:
        stk.pop()
    stk.push(i)
ans = 0
prev = 0
for j in stk:
    ans += nums[j] * (j - prev)
    prev = j
return ans
```

The stack invariant after processing index `i` is that it contains, in increasing order, exactly the indices `r <= i` with `nums[r] > nums[t]` for every `t` in `(r, i]`. Pushing `i` pops precisely those that are no longer strictly larger than everything after them, and leaves the rest untouched, so by induction the final stack is the strict suffix maxima. The accumulation is then `sum M(q)` by the argument above, which is the maximum score.

## Complexity

- **Time:** `O(n)` - every index is pushed and popped at most once, plus one pass over the stack.
- **Space:** `O(n)` for the stack in the worst case (strictly decreasing input).

## Edge cases

- `nums = [1,5,8]`: the stack keeps only index 2, score `2 * 8 = 16`.
- Strictly decreasing `[3,2,1]`: all indices survive, score `1*2 + 1*1 = 3`, matching the DP.
- Equal values `[5,5,5]`: only the last survives, score `2 * 5 = 10`; every path scores 10 anyway.
- Index 0 may be in the stack; its term is `nums[0] * 0 = 0`, which is harmless.
- The last index always survives, because nothing lies to its right.
