You are given `prices`, a `strategy` array of `-1` (buy), `0` (hold) and `1` (sell), and an even `k`. You may modify at most one block of `k` consecutive days: its first `k / 2` entries become `0` and its last `k / 2` become `1`. Profit is `sum(strategy[i] * prices[i])`; return the maximum achievable. With `n` up to `10^5`, the trap is to evaluate each window from scratch, which is `O(nk)`, or to only consider the window containing the largest prices, since the modification can also throw away profitable sells.

## The key observation

Profit is additive over days, so a modification changes only the chosen window. Inside it, the first half contributes nothing and the second half contributes exactly the price of each day. So the new profit is `base - old_window_contribution + sum(second_half_prices)`, and both window quantities are range sums, answerable in `O(1)` with prefix sums.

## Approach

- Build `s`, the prefix sums of `prices[i] * strategy[i]`, and `t`, the prefix sums of `prices`, both of length `n + 1`.
- `base = s[n]` is the profit with no modification; start `ans = base`.
- For every window ending just before index `i` (`i = k..n`):
  - old contribution: `s[i] - s[i - k]`
  - price sum of the last `k / 2` days: `t[i] - t[i - k/2]`
  - candidate: `base - (s[i] - s[i-k]) + (t[i] - t[i-k/2])`
- Keep the maximum and return it.

```text
s[0] = t[0] = 0
for i in 1..n:
    s[i] = s[i-1] + prices[i-1] * strategy[i-1]
    t[i] = t[i-1] + prices[i-1]

ans = s[n]
for i in k..n:
    old = s[i] - s[i-k]
    gain = t[i] - t[i-k/2]
    ans = max(ans, s[n] - old + gain)
return ans
```

The prefix arrays make each window's delta exact: `old` is precisely the contribution being overwritten, and `gain` is precisely the contribution of the days set to sell. Every legal modification is one window, and `i` ranges over all of them, so the maximum over candidates plus the unmodified base is the answer. Concretely, the first half's old contributions are subtracted without anything added back (those days become hold), while the second half's old contributions are subtracted and replaced by the raw prices (those days become sell) - exactly what the formula does.

## Complexity

- **Time:** `O(n)` - two prefix passes and one pass over the windows.
- **Space:** `O(n)` for the prefix arrays (both can be reduced to `O(1)` with rolling sums).

## Edge cases

- `k = n`: the only window is the whole array; the result is the sum of the second half's prices.
- The modification can reduce profit: `ans` starts at the untouched base.
- An already-optimal window: the candidate equals the base.
- `k = 2`: one day becomes hold and the next becomes sell.
- Negative products (buying on expensive days): the base may be negative and a modification may be the only way to improve it.
- Windows may overlap any earlier window; each is scored independently from the same base.
