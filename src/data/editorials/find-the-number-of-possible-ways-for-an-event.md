`n` performers each pick one of `x` stages; the stages that end up non-empty are the bands; each band receives a score from `1` to `y`. Count the configurations modulo `10^9+7`, with `n, x, y <= 1000`. Enumerating assignments is `x^n` and enumerating set partitions is the Bell number - both hopeless - but the two decisions are independent: assignments determine the bands, and scores depend only on how many bands there are. So count assignments by band count, then multiply by `y^bands`.

## Approach

Let `f[i][j]` be the number of ways to place the first `i` performers so that exactly `j` of the `x` stages are non-empty. For performer `i`:

- join one of the `j` occupied stages: `f[i-1][j] * j`
- open a new stage: `f[i-1][j-1] * (x - (j-1))` - any of the `x` stages not yet used

with `f[0][0] = 1`. After all performers, `f[n][j]` assignments use exactly `j` bands, and each band independently gets one of `y` scores, so the answer is `sum(f[n][j] * y^j)`, computing `y^j` incrementally.

```text
f[0][0] = 1
for i = 1 .. n:
    for j = 1 .. x:
        f[i][j] = (f[i-1][j] * j + f[i-1][j-1] * (x - j + 1)) % MOD
ans = 0; p = 1
for j = 1 .. x:
    p = p * y % MOD
    ans = (ans + f[n][j] * p) % MOD
return ans
```

The induction is direct: every placement of `i` performers with `j` non-empty stages comes from either `i-1` performers already on `j` stages (performer `i` joins one of them - `j` choices) or `i-1` performers on `j-1` stages (performer `i` opens one of the remaining `x-(j-1)` stages). These cases are disjoint and exhaustive, so `f` is exact. Multiplying `f[n][j]` by `y^j` assigns a score to each of the `j` labeled bands, and summing over `j` counts each event exactly once - stage labels are already distinguished by the assignment, matching the definition of distinct events.

## Complexity

- **Time:** `O(n * x)` - one transition per state, plus `O(x)` for the final sum.
- **Space:** `O(n * x)` in the reference; a rolling row needs only `O(x)`.

## Edge cases

- `n = 1, x = 2, y = 3`: `2 * 3 = 6`.
- `y = 1`: every score is 1 and the answer collapses to `x^n` (e.g. `32` for `n = 5, x = 2`).
- `x = 1`: one band, answer `y`.
- More stages than performers (`x > n`): stages above `n` stay empty, and the `(x - j + 1)` factor still counts them correctly when opened.
- `j > n` is never reachable (`f` stays 0).
- Large counts: every addition and multiplication is reduced modulo `10^9+7`.
