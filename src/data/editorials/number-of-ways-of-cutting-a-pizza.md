A `rows x cols` pizza of apples (`A`) and empty cells (`.`) must be cut into exactly `k` pieces with `k-1` straight cuts. Each cut splits the current piece along a grid line and hands the upper (horizontal) or left (vertical) part away; the last piece goes to the last person. Every piece must contain at least one apple. Count the cut sequences modulo `10^9 + 7`. The naive trap is enumerating cut sequences: every state offers up to `rows + cols` cut lines and the same leftover sub-pizza is reached by many different orders, so the search explodes. A second trap is requiring both sides of every cut to contain an apple - only the piece handed away must, and the remainder is validated by later cuts.

## The key observation

After any cuts the remaining piece is always a suffix rectangle, identified by its top-left corner `(i, j)`. The future depends only on `(i, j)` and the cuts still to make, so memoize `dfs(i, j, k)`. A 2D prefix sum over apple cells answers "does this rectangle contain an apple?" in $O(1)$, making each candidate cut cheap to test.

## Approach

- Build prefix sums `s` of size `(m+1) x (n+1)`, where `s[i][j]` is the number of apples in rows `< i` and columns `< j`.
- `dfs(i, j, k)`: when `k == 0` no cuts remain - return `1` if the rectangle rows `i..m-1`, columns `j..n-1` has an apple, otherwise `0`.
- For every horizontal line `x` from `i+1` to `m-1`: if the top part (rows `i..x-1`, columns `j..n-1`) has an apple, add `dfs(x, j, k-1)`.
- For every vertical line `y` from `j+1` to `n-1`: if the left part (rows `i..m-1`, columns `j..y-1`) has an apple, add `dfs(i, y, k-1)`.
- Return the sum modulo `10^9 + 7`; the answer is `dfs(0, 0, k-1)`.

```text
s = 2D prefix sums of apple cells
memo = {}

dfs(i, j, k):
    if k == 0:
        return 1 if apples(i..m-1, j..n-1) > 0 else 0
    if (i, j, k) in memo: return memo[(i, j, k)]
    ans = 0
    for x in i+1 .. m-1:
        if apples(i..x-1, j..n-1) > 0:
            ans += dfs(x, j, k-1)
    for y in j+1 .. n-1:
        if apples(i..m-1, j..y-1) > 0:
            ans += dfs(i, y, k-1)
    memo[(i, j, k)] = ans mod (10^9 + 7)
    return memo[(i, j, k)]

return dfs(0, 0, k-1)
```

Every valid sequence of `k-1` cuts begins with one cut line inside the rectangle, and the remainder is again a suffix rectangle - exactly the child state explored. Conversely every recursion branch is a legal cut whose handed-away piece has an apple. By induction on `k`: the base case reports whether the last piece has an apple; for `k > 0` the branches partition all legal first cuts, and each child counts completions that keep the remaining pieces non-empty. Different first cuts give different sequences, so nothing is double counted, and memoization only merges identical states.

## Complexity

- **Time:** $O(m n k (m + n))$ - $O(m n k)$ states, each scanning at most $m + n$ cut lines with $O(1)$ prefix queries.
- **Space:** $O(m n k)$ for the memo table plus $O(m n)$ for the prefix sums.

## Edge cases

- `k = 1`: no cuts, answer is 1 iff the whole pizza has an apple.
- No apples, or more pieces than apples: some piece must lack an apple, so the answer is 0.
- The prefix query `s[x][n] - s[i][n] - s[x][j] + s[i][j]` counts rows `i..x-1`, columns `j..n-1`.
