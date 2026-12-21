`a` has exactly four numbers; choose four increasing indices of `b` (up to 1e5 elements) maximizing the dot product. The trap is four nested loops, `O(n^4)`, or greedy matching - pairing each `a[j]` with the largest available `b` fails because indices must increase and a later coefficient can be negative, so grabbing a big value early can be wrong.

## The key observation

Only four matches are needed, so the state is just (how many of `a` are matched, how far into `b` we are): at most `4 * (n + 1)` states, and each decision is local - skip `b[j]` or use it for `a[i]`.

## Approach

- Define `dfs(i, j)`: the best score for matching `a[i..]` using `b[j..]`.
- If `j == len(b)`, return 0 when `i == 4` and negative infinity otherwise - no feasible completion.
- If `i == 4`, return 0.
- Otherwise return `max(dfs(i, j+1), a[i] * b[j] + dfs(i+1, j+1))`.
- Memoize on `(i, j)` and return `dfs(0, 0)`.

```text
dfs(i, j):
    if j == len(b): return 0 if i == 4 else -inf
    if i == 4: return 0
    if (i, j) in memo: return memo[(i, j)]
    res = max(dfs(i, j+1), a[i] * b[j] + dfs(i+1, j+1))
    memo[(i, j)] = res
    return res
return dfs(0, 0)
```

By induction on `(4 - i) + (len(b) - j)`: any selection of the remaining indices either does not use `b[j]` - a solution for `(i, j+1)` - or uses it as the match for `a[i]`, with the rest a solution for `(i+1, j+1)`. Both branches are explored and the maximum is returned, so the result is optimal. Negative infinity marks infeasible states so they can never win a maximization; since `len(b) >= 4` at least one feasible branch always exists.

## Complexity

- **Time:** `O(4n) = O(n)` - each state is computed once with two transitions.
- **Space:** `O(4n)` for the memo; the reference recurses up to n deep, while the same recurrence can be evaluated bottom-up over j keeping four running best values.

## Edge cases

- `len(b) == 4`: the only choice is all four indices, the answer is `sum(a[j] * b[j])`.
- All terms negative: the answer is negative; initializing a bottom-up maximum to 0 would be wrong.
- Products reach `1e10` each, so the total needs 64-bit integers.
- Equal values in `b`: indices still must be increasing, which the DP enforces.
- The sentinel must be low enough to lose and high enough that adding a product cannot overflow (the Java reference uses `Long.MIN_VALUE / 2`).
