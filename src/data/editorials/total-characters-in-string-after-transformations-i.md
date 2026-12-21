Every character advances one letter per transformation, except `z`, which is replaced by `"ab"`. After exactly `t` transformations we only need the length. With $|s| \le 10^5$ and $t \le 10^5$, the trap is simulating the string: each `z` adds a character and the length grows exponentially in `t`, so even moderate `t` is far too large to materialize.

## The key observation

Characters never interact. The transformation acts on each one independently, so it is enough to know how many characters of each letter exist: the state is a vector of 26 counts, and one transformation is a fixed linear map on that vector - `z` contributes one `a` and one `b`, and every other letter `c` contributes one `c+1`. Because the map is linear, applying it to the count vector is exactly the same as applying it to every character.

## Approach

Initialize `f[0][c]` with the frequency of letter `c` in `s`. For each step `i` from 1 to `t`, apply the recurrence: `f[i][0] = f[i-1][25]`, `f[i][1] = f[i-1][0] + f[i-1][25]`, and `f[i][j] = f[i-1][j-1]` for `j >= 2`. The answer is the sum of the last row modulo $10^9+7$.

```text
for c in s:
    f[0][c - 'a'] += 1
for i in 1..t:
    f[i][0] = f[i-1][25]
    f[i][1] = f[i-1][0] + f[i-1][25]
    for j in 2..25:
        f[i][j] = f[i-1][j-1]
return sum(f[t]) % mod
```

The invariant is that `f[i][c]` is the number of characters equal to `c` after `i` transformations. For `i = 0` this is the frequency count. For the step, every `z` is replaced by one `a` and one `b`, which is exactly the first two assignments, and every other letter `c` becomes `c+1` exactly once, which is the shift. Counts add because characters evolve independently, so the recurrence is exact by induction. The final length is the sum of all counts.

## Complexity

- **Time:** `O(26 t + n)` - one constant-size step per transformation.
- **Space:** `O(26 t)` for the table, reducible to `O(26)` by keeping only the previous row.

## Edge cases

- No `z` in the string: the length never changes.
- `t = 1`: a simple shift, with each `z` becoming `"ab"`.
- All `z`: the length grows quickly, but the counts are what matter.
- Fixed-width languages must reduce modulo at every step; the reference relies on Python's arbitrary-precision integers and reduces only the final sum.
- The length can exceed 32 bits, so the modulo is applied before returning.
