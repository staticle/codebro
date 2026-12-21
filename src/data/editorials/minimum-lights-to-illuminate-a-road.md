Positions `0..n-1` form a road; a working bulb at `i` with value `v` illuminates `[max(0, i-v), min(n-1, i+v)]`, and an additional bulb placed anywhere illuminates only `[j-1, j+1]`. We must make every position visible with the fewest added bulbs. With `n <= 10^5`, the trap is marking coverage cell by cell for each bulb, which costs `O(n v)` per bulb, or a position-by-position greedy that re-scans the road.

## Approach

Use a difference array `d` of length `n`: for each working bulb with `v > 0`, compute its clamped interval `[l, r]` and do `d[l] += 1`, `d[r+1] -= 1` when `r + 1 < n`. Then sweep left to right keeping the running coverage `s`; `s == 0` marks a position no working bulb sees, so consecutive zeros form maximal uncovered runs. A run of length `cnt` needs exactly `ceil(cnt / 3) = (cnt + 2) // 3` added bulbs: each added bulb lights at most 3 positions, and bulbs placed at `runStart + 1, runStart + 4, ...` each light 3 positions inside the run — this works even for a run touching the road's edge, since the first bulb at `runStart + 1` still covers `runStart` through `runStart + 2`. Flush each run when coverage returns to positive, and flush once more after the loop for a trailing run.

```text
d = [0] * n
for i, v in lights:
    if v > 0:
        l = max(0, i - v); r = min(n - 1, i + v)
        d[l] += 1
        if r + 1 < n: d[r + 1] -= 1
ans = 0; cnt = 0; s = 0
for x in d:
    s += x
    if s == 0:
        cnt += 1
    else:
        ans += (cnt + 2) // 3
        cnt = 0
ans += (cnt + 2) // 3
return ans
```

Correctness: the prefix sum of `d` is exactly the number of working bulbs covering each position, so `s == 0` is precisely "invisible". Uncovered runs are separated by covered positions and are independent: an added bulb spanning two runs would waste a lit position on an already-covered cell, so it can serve at most one run with 3 positions; each run therefore needs at least `ceil(len / 3)` bulbs, and the placement above achieves that bound per run simultaneously, so the sum over runs is optimal. A flush with `cnt == 0` adds `(0 + 2) // 3 = 0`, so empty stretches are harmless.

## Complexity

- **Time:** `O(n)` — one pass to build `d`, one to sweep.
- **Space:** `O(n)` for `d`.

## Edge cases

- No working bulbs: one run of length `n`, answer `ceil(n / 3)`.
- Fully covered road: every position has `s > 0`, so nothing is added.
- `v >= n`: clamping makes a single bulb cover the whole road.
- A run starting at position 0: the first bulb at position 1 covers 3 positions; edge clipping only ever reduces a bulb's span, and the bound still holds.
- `lights[i] = 0`: contributes nothing and is skipped.
- `n = 1`: one uncovered position needs 1 bulb, and `(1 + 2) // 3 = 1`.
