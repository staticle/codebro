A printer prints a run of one repeated character per turn, anywhere in the string, over whatever is already there. Return the minimum number of turns for `s` (length at most 100). The naive trap is printing each maximal run once - optimal for `aaabbb`, but wrong for `aba`: three runs, yet two turns suffice (`aaa`, then `b` over the middle). The constraint that matters is `n <= 100`, which makes the `O(n^3)` interval DP the intended solution: decide for every substring how many turns it needs.

## Approach

- `f[i][j]` is the minimum turns for `s[i..j]`.
- Base: `f[i][i] = 1`.
- Iterate `i` from `n-1` down to 0 and `j` from `i+1` up to `n-1`, so `f[i][j-1]`, `f[i][k]` and `f[k+1][j]` are already known.
- If `s[i] == s[j]`, the last character costs nothing extra: `f[i][j] = f[i][j-1]`.
- Otherwise try every cut: `f[i][j] = min(f[i][k] + f[k+1][j])` for `k` from `i` to `j-1`.
- Answer: `f[0][n-1]`.

```text
f = n x n table, all infinity
for i from n-1 down to 0:
    f[i][i] = 1
    for j from i+1 to n-1:
        if s[i] == s[j]:
            f[i][j] = f[i][j-1]
        else:
            for k from i to j-1:
                f[i][j] = min(f[i][j], f[i][k] + f[k+1][j])
return f[0][n-1]
```

`f[i][j]` is the minimum over schedules confined to `[i, j]`. Upper bounds: concatenating schedules for `[i,k]` and `[k+1,j]` gives one for `[i,j]`, and when `s[i] == s[j]`, a schedule for `[i,j-1]` becomes one for `[i,j]` by stretching the turn that prints `s[i]` to cover `j` - the middle is repainted later anyway. Lower bounds: restricting a schedule for `[i,j]` to `[i,j-1]` (truncating turns that cross `j-1`) needs no more turns, so `f[i][j-1] <= f[i][j]`; and if `s[i] != s[j]`, tighten every turn to the span of the positions it finally prints. Those spans are nested or disjoint - a later turn overlapping an earlier one must lie inside it, or it would repaint the earlier one's endpoint. The top-level spans partition `[i,j]`, and a single span covering everything would print both `i` and `j` with the same character, impossible when they differ - so some boundary `k` separates the schedule into two independent parts, giving `f[i][k] + f[k+1][j] <= f[i][j]`. Minimizing over `k` matches the recurrence.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` states, `O(n)` cuts each; the equal-ends shortcut skips the loop in that case.
- **Space:** `O(n^2)` for the table.

## Edge cases

- `n == 1`: one turn.
- All characters equal: the shortcut collapses everything to 1.
- `"aba"`: 2 - the motivating case.
- `"abab"`: 3 - `aaa`, `b` in the middle, `b` at the end.
- `"aaabbb"`: 2, so run counting is not always wrong, just not always right.

