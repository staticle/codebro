`arr` is positive, and we need two non-overlapping sub-arrays, each summing to `target`, with minimum total length, or `-1`. With `n <= 10^5`, enumerating matching sub-arrays and pairing them is too slow in the worst case. The naive traps are pairing overlapping windows, forgetting that the first sub-array must end before the second begins, and not precomputing the best single length for each prefix.

## The key observation

All elements are positive, so prefix sums are strictly increasing: for a window ending at `i` there is at most one start `j` with `sum(arr[j..i-1]) = target`, and each prefix sum occurs exactly once. If `f[i]` is the minimum length of a target-sum sub-array inside the first `i` elements, then for a window `[j, i)` the best pair with this second window is `f[j] + (i - j)`: the first sub-array lives in `arr[0..j-1]`, so the two cannot overlap.

## Approach

1. Keep a map `d` from prefix sum to boundary index, starting with `d[0] = 0`, and `f[0] = INF`.
2. For `i = 1..n`: add `arr[i-1]` to the running sum `s`, and carry `f[i] = f[i-1]`.
3. If `s - target` is in `d` at boundary `j`, the window `[j, i)` sums to `target`: update `f[i] = min(f[i], i - j)` and the answer with `f[j] + (i - j)`.
4. Record `d[s] = i`.
5. Return `-1` if the answer was never set.

```text
minSumOfLengths(arr, target):
    d = {0: 0}
    s = 0
    f = array of size n+1 filled with INF
    ans = INF
    for i, v in enumerate(arr, start = 1):
        s += v
        f[i] = f[i-1]
        if s - target in d:
            j = d[s - target]
            f[i] = min(f[i], i - j)
            ans = min(ans, f[j] + (i - j))
        d[s] = i
    return (ans == INF) ? -1 : ans
```

`f[i]` is correct by induction: it is the best either entirely before `i` (`f[i-1]`) or a window ending exactly at `i`. For any valid pair, let the second window be `[j, i)`; the first ends at or before `j`, so `f[j]` is at most its length, and the answer computed at step `i` is at most the pair's total length. Conversely, every value combined with `f[j]` comes from an actual window ending before `j`, so each update is a valid non-overlapping pair. Hence the minimum over updates equals the optimum. Because all values are positive, `d` never needs to resolve duplicates: each prefix sum occurs once.

## Complexity

- **Time:** `O(n)` - one pass with constant work per element.
- **Space:** `O(n)` for the map and the `f` array.

## Edge cases

- Only one target sub-array, e.g. `[4,3,2,6,2,3,4]` with target 6: `-1`.
- No target sub-array at all: `-1`.
- `target` larger than the total sum: `-1`.
- Adjacent windows, like the two `[3]`s in `[3,2,2,4,3]`: allowed, they only share a boundary.
- Overlapping candidate windows are never paired, because `f[j]` only covers `arr[0..j-1]`.
- A single element equal to `target`: handled like any other window.
