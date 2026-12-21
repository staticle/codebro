A row of `n` players: each round, the `i`-th player from the front faces the `i`-th from the back, winners are re-sorted ascending, and an odd middle player advances for free. Players `firstPlayer` and `secondPlayer` beat everyone, and all other results are ours to choose. Return the earliest and latest round in which they face each other. With `n <= 28`, the naive trap is simulating one bracket - the meeting round depends on every other result, and each round offers up to $2^{n/2}$ outcome choices, so the answer needs a min/max over all of them.

## The key observation

With 0-indexed positions `l < r` in a row of `n`, the pairing is `i` against `n-1-i`, so the two players meet in a round exactly when `l + r == n - 1`. After a round, the future depends only on their new positions and the number of survivors, because the pairing depends only on the ordering.

## Approach

Memoize a DFS over `(l, r, n)`:

1. If `l + r == n - 1`, they meet now: return `(1, 1)`.
2. Otherwise enumerate all $2^m$ winner assignments for the $m = n/2$ pairs. Bit `j` means front player `j` wins; otherwise player `n-1-j` wins. When `n` is odd, the middle player advances.
3. Force both tracked players to win their matches.
4. Count winners before each of them to get their new positions `a` and `b`, and let `c` be the total number of winners.
5. Recurse on `(a, b, c)`, take the minimum of the earliest values and the maximum of the latest values, and add 1 for the current round.

```text
dfs(l, r, n):
    if l + r == n - 1: return (1, 1)
    best = (infinity, -infinity)
    m = n / 2
    for mask in 0 .. 2^m - 1:
        win = array of n booleans, false
        for j in 0 .. m - 1:
            if bit j of mask: win[j] = true
            else: win[n - 1 - j] = true
        if n is odd: win[m] = true
        win[l] = win[r] = true
        win[n - 1 - l] = win[n - 1 - r] = false
        a, b, c = 0, 0, 0
        for j in 0 .. n - 1:
            if j == l: a = c
            if j == r: b = c
            if win[j]: c += 1
        e, f = dfs(a, b, c)
        best = (min(best.first, e + 1), max(best.second, f + 1))
    return best
```

Each mask is a complete, distinct assignment of round outcomes, and forcing the two players to win is valid because they beat anyone. The triple `(a, b, c)` fully determines the next round's row, so the recursion explores every possible future. By induction on `n`, the recursive call returns the exact earliest and latest rounds from that state, and adding 1 shifts them to the current round; taking the min and max over all masks is therefore exact.

## Complexity

- **Time:** $O(n^3 \cdot 2^{n/2})$ worst case - memoized states `(l, r, n)` with at most $2^{n/2}$ masks each; at `n = 28` this is tens of millions of mask iterations, and far fewer states are actually reached.
- **Space:** $O(n^3)$ for the memo table and recursion.

## Edge cases

- `n = 2`: they meet immediately, `[1, 1]`.
- Mirrored positions (`l + r == n - 1`): `[1, 1]`.
- Odd `n`: the middle player advances without playing.
- `firstPlayer = 1, secondPlayer = n`: always `[1, 1]`.
