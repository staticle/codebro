Count how many times the digit `1` appears when writing every integer from `0` to `n`, with `n` up to $10^9$. Iterating over all numbers and counting digits is $O(n \log n)$ - around $10^{10}$ digit inspections at the limit - so it is far too slow. The naive trap is counting numbers that contain a `1` instead of digits (a number like `11` contributes two), and mishandling the upper bound or leading zeros.

## Approach

The reference solution is a digit DP over the decimal string $s$ of `n`, enumerating each number in $[0, n]$ exactly once as a fixed-length string with leading zeros. The state is `(i, cnt, limit)`: position `i`, how many `1` digits have been placed so far, and whether the prefix still equals the prefix of `n`. At position `i` the next digit ranges from `0` to `up`, where `up = s[i]` when `limit` holds and `9` otherwise. Each choice `j` recurses with `cnt + (j == 1)` and with the new limit `limit and j == up`. When `i` passes the last position, the accumulated `cnt` is returned. Memoizing on the triple avoids re-exploring identical states.

```text
dfs(i, cnt, limit):
    if i == len(s):
        return cnt
    up = s[i] if limit else 9
    ans = 0
    for j in 0 .. up:
        ans += dfs(i + 1, cnt + (j == 1), limit and j == up)
    return ans

return dfs(0, 0, true)
```

Why is it exact? Padded decimal strings of length $L$ are in one-to-one correspondence with the integers $0$ to $10^L - 1$, ordered lexicographically exactly as the integers are ordered numerically, so the `limit` rule keeps precisely the strings not exceeding $s$ - that is, the numbers $0 \ldots n$. Leading zeros represent nothing in the value and contribute nothing to `cnt`, so they are harmless. Each leaf corresponds to one number and returns exactly the number of `1` digits in it; summing over all leaves gives the total, and memoization only merges states with identical futures.

## Complexity

- **Time:** $O(L^2)$ states times at most 10 transitions, where $L \le 10$ is the number of digits - effectively constant, and far below $O(n \log n)$.
- **Space:** $O(L^2)$ memo entries.

## Edge cases

- `n = 0`: the only string is `0`, returning 0.
- `n = 1`: returns 1.
- `n = 9`: only `1`, returning 1.
- `n = 10`: `1` and the `1` in `10`, returning 2.
- `n = 11`: two from `11` itself plus the earlier ones.
- Repeated digits such as `111`: each position is counted independently at the leaves, so no occurrence is lost.
