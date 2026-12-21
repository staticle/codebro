There are `n` people and 40 hat types, each person likes some subset of hats, and no two people may wear the same hat: count the valid assignments modulo $10^9 + 7$. The constraints point the way - `n <= 10` while hats go up to 40. The naive trap is enumerating assignments person by person: up to $40^{10}$ combinations. A DP over people that does not remember which hats are used is equally wrong, because it counts the same hat assignment many times.

## The key observation

Ten people fit in a bitmask of $2^{10} = 1024$ states. Hats, on the other hand, are naturally processed one at a time, and after a hat is decided the only thing that matters is which people already have one. So the mask goes over people and the loop goes over hats.

## Approach

1. Build `g[h]`, the list of people who like hat `h`, and let `m` be the largest hat anyone likes (`m <= 40`).
2. Let `f[i][j]` be the number of ways to use hats `1..i` so that exactly the people in mask `j` wear one of them.
3. Base case: `f[0][0] = 1`.
4. For hat `i` and mask `j`, copy `f[i-1][j]` (hat `i` unused), then for each person `k` in `g[i]` whose bit is set in `j`, add `f[i-1][j ^ (1 << k)]` (hat `i` goes to `k`), reducing modulo $10^9+7$.
5. Return `f[m][(1 << n) - 1]`.

```text
g = empty lists for hats 1..m
for person p, for each hat h they like:
    g[h].append(p)

f = table (m + 1) x (1 << n), zeroed
f[0][0] = 1
for i in 1..m:
    for j in 0 .. (1 << n) - 1:
        f[i][j] = f[i-1][j]
        for k in g[i]:
            if bit k of j is set:
                f[i][j] += f[i-1][j without bit k]
                f[i][j] %= 1_000_000_007
return f[m][(1 << n) - 1]
```

Invariant: `f[i][j]` counts the assignments in which exactly the people in `j` wear a hat among `1..i`, all hats distinct. Every such assignment either leaves hat `i` unused - the copied term - or gives it to exactly one person `k` in `j` who likes it, leaving an assignment over `1..i-1` for mask `j \ {k}`; each is counted once by its `k`. The cases are disjoint and exhaustive, so the recurrence is exact. After all hats up to `m`, the only mask of interest is the full one, and hats above `m` are liked by nobody.

## Complexity

- **Time:** `O(m * 2^n * n)` worst case - about 40 × 1024 × 10 transitions.
- **Space:** `O(m * 2^n)` as written; only the previous layer is read, so `O(2^n)` suffices.

## Edge cases

- One person: the answer is the size of their preference list.
- More people than any hat can serve: the full mask is unreachable and the DP returns 0.
- Everyone likes only the same hat, with `n > 1`: 0.
- A hat liked by nobody: the copy term carries the counts forward unchanged.
- Hat 40 in use while smaller numbers are unused: `m` is the maximum, and the loop covers every hat up to it.
- Large counts: every addition is reduced modulo $10^9+7$.
