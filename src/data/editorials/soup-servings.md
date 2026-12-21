Four serving operations are chosen uniformly at random each turn, and the process stops as soon as either soup is used up. We need `P(A empties first) + 0.5 * P(both empty on the same turn)`. The state is the pair of remaining amounts, and `n` can be huge, so a plain recursion over milliliters is both exponential and far too large; two reductions make it tiny.

## The key observation

Every operation pours a multiple of 25 mL, and a soup with `i` units (25 mL each) left is emptied by a pour of `d` units exactly when `d >= i`. So only `ceil(remaining / 25)` matters - the state is `(i, j)` in units and the four operations become `(4, 0)`, `(3, 1)`, `(2, 2)`, `(1, 3)`. Second, for large `n` the answer is 1 within the accepted `10^-5`: each turn removes on average 2.5 units from A but only 1.5 from B, so A wins almost surely, and past roughly 4800 mL the error is below tolerance.

## Approach

- `dfs(i, j)` with memoization.
- If both are `<= 0`: `0.5` - both emptied on this turn, half credit.
- If `i <= 0`: `1` - A emptied first.
- If `j <= 0`: `0` - B emptied first.
- Otherwise the average of the four transitions.
- Start at `(ceil(n / 25), ceil(n / 25))`, or return `1` when `n > 4800`.

```text
dfs(i, j):
    if i <= 0 and j <= 0: return 0.5
    if i <= 0: return 1.0
    if j <= 0: return 0.0
    if memo[i][j] is set: return memo[i][j]
    memo[i][j] = 0.25 * (dfs(i-4, j) + dfs(i-3, j-1)
                      + dfs(i-2, j-2) + dfs(i-1, j-3))
    return memo[i][j]

if n > 4800: return 1
return dfs(ceil(n/25), ceil(n/25))
```

The process is memoryless: the remaining amounts determine the future, so the value function obeys exactly the recursion above by the law of total probability over the four equally likely operations. The base cases encode the three terminal outcomes correctly, including simultaneous emptying, which contributes `0.5` because it counts half toward "A first". Memoization is sound because each state's value is a deterministic function of the state, and the unit reduction is exact because within one 25 mL block the set of pours that empty a soup is unchanged. The cutoff returns `1` only where the true value differs by less than the tolerance.

## Complexity

- **Time:** `O(N^2)` with `N = min(ceil(n / 25), 192)` - each state is evaluated once with four constant-time transitions.
- **Space:** `O(N^2)` for the memo table, plus `O(N)` recursion depth.

## Edge cases

- `n <= 25`: one unit, `dfs(1, 1) = 0.625`.
- The `(2, 2)` operation can empty both soups at once - the `0.5` base case.
- A pour larger than what remains simply empties the soup - the `<= 0` base cases cover it.
- `n > 4800`: return `1`.
- Multiples of 25 and in-between values: `ceil` maps both correctly.
