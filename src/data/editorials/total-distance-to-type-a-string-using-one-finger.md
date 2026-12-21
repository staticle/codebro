Compute the total Manhattan distance a single finger travels to type `s`, starting on the key `'a'`. The string can be `10^4` characters, but there is no search here at all: the keyboard is a fixed grid, so every key has one coordinate and each keystroke contributes an independent distance. The naive trap is overthinking - trying to plan moves, batch letters by row, or simulate anything beyond walking the key layout once.

## Approach

Hard-code the layout: row 0 is `qwertyuiop`, row 1 is `asdfghjkl`, row 2 is `zxcvbnm`. Build a map from letter to `(row, col)` once, keyed by the character itself so no arithmetic on ordinals is needed. Start with `pre = 'a'`, whose coordinates are `(1, 0)`. For each character of `s`, look up both `pre` and the current key, add `|x1 - x2| + |y1 - y2|` to the running total, then set `pre` to the current key. Repeated characters contribute `0` for free, so no special casing is needed.

```text
pos = {}
for each row i in rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"]:
    for each column j, key in row: pos[key] = (i, j)

pre = 'a'; ans = 0
for cur in s:
    ans += abs(pos[pre].r - pos[cur].r) + abs(pos[pre].c - pos[cur].c)
    pre = cur
return ans
```

## Complexity

- **Time:** `O(|s|)` after an `O(26)` table build.
- **Space:** `O(1)` - the table is fixed size.

## Edge cases

- `s = "a"`: the first move starts and ends on `'a'`, contributing `0`.
- Repeats like `"ll"`: distance `0` between identical keys.
- Row-length differences (row 1 has 9 keys, row 2 has 7) are handled by explicit coordinates rather than index arithmetic.
- Total distance fits in a 64-bit integer: at most `10^4` moves, each of bounded length on a 3x10 grid.
- Every lowercase letter appears in exactly one row, so the lookup table covers all inputs; no fallback path is required.