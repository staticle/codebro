Alice plays a prefix of the levels in order, Bob plays the remaining suffix, and each must play at least one level. Clearing level `i` (`possible[i] == 1`) scores `+1`, failing it (`0`) scores `-1`. Find the smallest split where Alice's score is strictly greater than Bob's, or `-1`. With `n` up to `10^5`, recomputing both sides for every split is `O(n^2)`; the trick is that the total score is fixed, so Bob's share is just the remainder of Alice's running prefix.

## Approach

Let `s` be the total score and `t` the prefix score after `i` levels. Bob's score is exactly `s - t`, so the condition `t > s - t` needs no second pass over the suffix. The reference accumulates `t` for `i = 1` through `n - 1` - the loop deliberately stops before the last level because Bob must play at least one - and returns the first `i` that passes. Since the scan goes left to right, the first hit is the minimum number of levels. If nothing passes, it returns `-1`.

```text
s = sum(possible[i] == 1 ? 1 : -1 for all i)
t = 0
for i = 1 to n - 1:
    t += possible[i - 1] == 1 ? 1 : -1
    if t > s - t:
        return i
return -1
```

After iteration `i`, `t` equals the sum of scores over `possible[0..i-1]`, which is Alice's score for playing `i` levels, and `s - t` is Bob's score for the remaining `n - i` levels, so the tested inequality is exactly "Alice has more points than Bob". The returned `i` is the smallest index in `1..n-1` satisfying it, so it is the minimum; `i = n` is excluded because it would leave Bob with no level, and no earlier `i` passed by construction.

## Complexity

- **Time:** `O(n)` - one pass to total the scores and one pass over the splits.
- **Space:** `O(1)` - two running sums.

## Edge cases

- No split gives Alice more points: return `-1` (for example `[0,0]`).
- `n = 2`: only `i = 1` is considered, so Alice wins exactly when `possible[0] > possible[1]` in score.
- All ones with `n = 5`: `i = 3` is the first split with `3 > 2`.
- Ties do not count - the comparison is strict, as the problem requires more points.
- Alice must play at least one level, so the scan starts at `i = 1`.
