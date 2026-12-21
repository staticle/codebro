The password is any `n`-digit string over `0..k-1`, and the safe checks the last `n` digits after every keystroke, so we need the shortest string containing every such password as a substring - any one of them. With `k^n <= 4096`, the naive trap is concatenating all passwords (length about `n * k^n`, full of redundancy), and a second trap is searching over strings instead of over an Eulerian structure.

## The key observation

Treat each `(n-1)`-digit prefix as a vertex and each `n`-digit password as the directed edge from its first `n-1` digits to its last `n-1` digits. Every vertex has exactly `k` incoming and `k` outgoing edges, so the graph is Eulerian and a single Eulerian circuit uses every password exactly once. Typing the circuit's digits covers all `k^n` passwords in `k^n + n - 1` keystrokes (the extra `n-1` spell the initial prefix), and no shorter string can do it because a string of length `L` has only `L - n + 1` windows of length `n`.

## Approach

- `mod = 10^(n-1)` turns a decimal edge number back into its last `n-1` digits.
- `dfs(u)`: for each digit `x` from 0 to `k-1`, form the edge `e = u * 10 + x`.
- If `e` is unvisited: mark it, recurse on `e % mod`, and append `x` to the output after the recursion returns.
- Start at vertex 0, then append `n-1` zeros to spell the starting vertex at the end.
- This is Hierholzer's algorithm: post-order appends digits along the circuit as edges finish, so the output is the circuit read backwards.
- The `u * 10 + x` encoding is exact because `k <= 10`, so every digit is a single decimal digit.

```text
mod = 10^(n-1)
vis = empty set
ans = []

dfs(u):
    for x in 0 .. k - 1:
        e = u * 10 + x
        if e not in vis:
            vis.add(e)
            dfs(e % mod)
            ans.append(x)

dfs(0)
ans.append("0" * (n - 1))
return join(ans)
```

Each unvisited edge is taken exactly once, and its digit is appended only after every edge reachable from its head is finished - the post-order invariant of Hierholzer's algorithm. The appended digits, read in reverse, form a walk that uses every edge and returns to the start; the trailing `n-1` zeros make the full string begin and end at the start vertex. Every edge (password) appears as a window exactly once, and the window-count bound shows the length is minimal.

## Complexity

- **Time:** `O(k^(n+1))` worst case - `k^n` edges are traversed once and each call scans at most `k` digits; with `k <= 10` this is effectively linear in the number of passwords.
- **Space:** `O(k^n)` for the visited set plus `O(k^n)` recursion depth.

## Edge cases

- `n = 1`: `mod = 1`, every digit is a self-loop, and the answer is a permutation of all digits of length `k` (the reference returns `"10"` for `k = 2`).
- `k = 1`: only `0...0` exists, and the answer is `n` zeros.
- `k = 10`: every decimal digit is used, and the encoding is exact.
- Repeated digits in the answer are expected - it is a walk, not a set.
- `n = 1, k = 1`: returns `"0"`.
