You walk the moves `'U'`, `'D'`, `'L'`, `'R'` of a string `s` on a 2D grid, but you must first delete exactly one contiguous substring of length `k`, and you want to know how many distinct final coordinates the remaining walk can end at. With `|s| <= 10^5` there are up to `10^5` deletion windows, and replaying the walk for each window is `O(n * k)` - too slow at the top of the range. The trap is treating the deletion as something you simulate; in fact every window's effect on the endpoint is its own displacement, which prefix sums read off in constant time.

## The key observation

Removing a length-`k` window changes the endpoint by exactly the negation of that window's displacement. So the endpoint for a window is `(total - window)` in each coordinate, and the answer is the number of distinct such endpoints over all `n - k + 1` windows.

## Approach

- Sweep the string once, recording prefix coordinates `f[i]` (x after `i` moves) and `g[i]` (y after `i` moves).
- The full walk ends at `(f[n], g[n])`.
- For each window ending at index `i` with `i` from `k` to `n`, its displacement is `(f[i] - f[i - k], g[i] - g[i - k])`, so the endpoint after removing it is `(f[n] - dx, g[n] - dy)`.
- Insert each endpoint into a set and return its size. Some languages pack the pair into a single integer like `a * n + b` to hash it cheaply; coordinates are bounded by `n`, so the packing is lossless.

```text
f[0] = g[0] = 0
for i in 1 .. n:
    apply move s[i - 1] to running (x, y)
    f[i] = x; g[i] = y
result = empty set
for i in k .. n:
    dx = f[i] - f[i - k]
    dy = g[i] - g[i - k]
    result.add((f[n] - dx, g[n] - dy))
return len(result)
```

The invariant is that `f[i]` and `g[i]` are the coordinates reached after the first `i` moves, so the sum over any contiguous window `[i - k, i - 1]` is the difference `f[i] - f[i - k]` (and likewise for y), because prefix differences telescope. Removing that window leaves the walk with total minus window displacement, and every deletion window corresponds to exactly one index `i` in `[k, n]`, so the set sees every reachable endpoint exactly once per window - duplicates collapse, which is what we want to count.

## Complexity

- **Time:** `O(n)` for the sweep plus `O(n)` set insertions.
- **Space:** `O(n)` for the prefix arrays and the set.

## Edge cases

- `k = n`: one window, one endpoint, answer `1` (example `"UDLR"`).
- `k = 1`: up to `n` distinct endpoints, e.g. `"LUL"` gives `2` because the two `'L'` windows are identical.
- Strings where every window has the same displacement, like `"UU"` with `k = 1`, collapse to a single point.
- Coordinates stay within `[-n, n]`, so a packed hash key like `a * n + b` never collides.