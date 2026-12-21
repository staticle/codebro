Type the word with two fingers whose starting positions are free, minimizing total Manhattan distance on a keyboard laid out in rows of six letters. A greedy "use the closer finger" rule fails: reserving a finger on a letter you will need again can beat always moving the nearest one. The naive exact search assigns each character to one of the two fingers, $2^n$ possibilities. The structural observation that tames it: after typing character $i$, at least one finger sits exactly on `word[i]`, so the relevant state is just where the other finger is.

## Approach

Map a letter index `v` to $(v / 6, v \bmod 6)$ and use Manhattan distance. The reference keeps a symmetric table `f[i][x][y]`: the minimum cost after typing `word[0..i]` with the fingers on letters `x` and `y`.

1. Initialize `f[0][word[0]][j] = f[0][j][word[0]] = 0` for every `j`: the first letter is typed for free, and the other finger may start anywhere.
2. For `i ≥ 1`, let `a = word[i-1]`, `b = word[i]`, `d = dist(a, b)`. For every `j`:
3. Move the finger on `a` to `b`: `f[i][b][j] = min(f[i][b][j], f[i-1][a][j] + d)`, and symmetrically `f[i][j][b]` from `f[i-1][j][a] + d`.
4. If `j == a`, the stationary finger is `a`; for every `k`, move the other finger from `k` to `b` at cost `t = dist(k, b)`: update `f[i][b][a]` from `f[i-1][k][a] + t` and `f[i][a][b]` from `f[i-1][a][k] + t`.
5. Return the minimum over all last-row states that place a finger on `word[-1]`.

```text
f[0][w0][j] = f[0][j][w0] = 0 for all j
for i = 1 .. n-1:
    a = word[i-1]; b = word[i]; d = dist(a, b)
    for j = 0 .. 25:
        f[i][b][j] = min(f[i][b][j], f[i-1][a][j] + d)
        f[i][j][b] = min(f[i][j][b], f[i-1][j][a] + d)
        if j == a:
            for k = 0 .. 25:
                t = dist(k, b)
                f[i][b][a] = min(f[i][b][a], f[i-1][k][a] + t)
                f[i][a][b] = min(f[i][a][b], f[i-1][a][k] + t)
return min over j of f[n-1][word[n-1]][j] and f[n-1][j][word[n-1]]
```

By induction on `i`, `f[i][x][y]` is the minimum cost of typing the prefix and ending with fingers on `x` and `y`. The base is exact because initial positions are free. For the step, the last character `b` is typed by one finger: either it is the finger that typed `a` (step 3, cost `d`), or it is the other finger, which was at some `k` while a finger stayed on `a` (step 4, cost `dist(k, b)`). Every legal play falls into one of these cases, and each transition charges exactly its movement. The minimum over states containing the last letter is the optimum.

## Complexity

- **Time:** `O(n · 26^2)` - 26 values of `j` per character plus a 26-step inner loop when `j == a`.
- **Space:** `O(n · 26^2)` as written; only the previous row is read, so it rolls to `O(26^2)`.

## Edge cases

- `"CA"`: answer `0`, because the second finger may start on `A`.
- All characters equal: `0`.
- Alternating two letters: one finger per letter, `0` after the first.
- Both fingers may share a letter; no exclusion is needed.
- Manhattan distance on the 6-column grid handles row changes.

