We pick a subset of fruits, pay each chosen fruit's price either in full or half (floor) using at most `maxCoupons` coupons, keep the total within `maxAmount`, and maximize tastiness. With `n <= 100`, enumerating subsets is hopeless, and ratio-based greedy is wrong: a cheap-but-tasty fruit can block a better combination later, and coupons couple the choices even more tightly. The right model is 0/1 knapsack with two resources - money and coupons - solved by memoized search over `(index, budget left, coupons left)`.

## Approach

- Define `dfs(i, j, k)` as the best tastiness obtainable from fruits `i..n-1` with `j` money and `k` coupons left.
- At `i == n` return `0`.
- Option one: skip fruit `i`, giving `dfs(i+1, j, k)`.
- Option two: if `j >= price[i]`, buy it at full price, giving `dfs(i+1, j - price[i], k) + tastiness[i]`.
- Option three: if `k > 0` and `j >= price[i] // 2`, buy it with a coupon, giving `dfs(i+1, j - price[i] // 2, k - 1) + tastiness[i]`.
- Return the maximum of the options, memoized in a 3D table, starting from `dfs(0, maxAmount, maxCoupons)`.

```text
dfs(i, j, k):
    if i == n: return 0
    if f[i][j][k] is cached: return f[i][j][k]
    ans = dfs(i+1, j, k)
    if j >= price[i]:
        ans = max(ans, dfs(i+1, j - price[i], k) + tastiness[i])
    if k > 0 and j >= price[i] / 2:
        ans = max(ans, dfs(i+1, j - price[i] / 2, k - 1) + tastiness[i])
    f[i][j][k] = ans
    return ans

return dfs(0, maxAmount, maxCoupons)
```

Every feasible purchase plan decides, for fruit `i`, exactly one of: not buy it, buy it fully, or buy it with a coupon - the three branches above. Each branch charges the correct amount, spends the correct coupon count, adds the fruit's tastiness, and leaves a smaller instance whose optimum is `dfs` of the next state. By induction on `n - i`, the maximum over the branches is the true optimum; the base case `i == n` has nothing left to buy.

## Complexity

- **Time:** `O(n * maxAmount * maxCoupons)` - each state is computed once and does constant work.
- **Space:** `O(n * maxAmount * maxCoupons)` for the memo table.

## Edge cases

- `maxCoupons = 0`: the coupon branch never runs, leaving ordinary knapsack.
- `price[i] = 0`: both branches are affordable; the coupon on a free fruit is never beneficial but the maximum ignores it.
- Odd price, e.g. `7`: the coupon costs `3`, the floor of half.
- No fruit affordable: every branch falls back to skipping, answer `0`.
- `tastiness[i] = 0`: buying such a fruit can never increase the answer.
