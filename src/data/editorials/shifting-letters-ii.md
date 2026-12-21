A string and a list of range shifts are given: `shifts[i] = [start, end, direction]` shifts every character in the inclusive range forward when direction is 1 and backward when it is 0, wrapping around the alphabet. Apply all of them and return the final string. With both lengths up to `5 * 10^4`, applying each shift character by character is `O(n * m) = 2.5 * 10^9` operations - too slow. The traps are rebuilding the string per shift, forgetting that direction 0 means `-1` (not 0), and using a modulo that returns negative values for net backward shifts.

## The key observation

Shifts commute, and every character is affected only by shifts whose range covers its index. So each index needs just the net sum of `+1`/`-1` contributions, taken modulo 26 - and all net sums can be computed at once with a difference array: add the delta at `start`, subtract it at `end + 1`, then take one prefix sum.

## Approach

- Create a difference array `d` of length `n + 1`.
- For each `[l, r, dir]`, let `delta = 1` if `dir == 1` else `-1`; do `d[l] += delta` and `d[r + 1] -= delta`.
- Turn `d` into prefix sums so that `d[i]` is the net shift at index `i`.
- For each character compute `(c - 'a' + d[i]) mod 26` with a non-negative modulo and map back to a letter.

```text
n = len(s)
d = [0] * (n + 1)
for [l, r, dir] in shifts:
    delta = dir == 1 ? 1 : -1
    d[l] += delta
    d[r + 1] -= delta
for i in 1 .. n:
    d[i] += d[i - 1]
result = ""
for i in 0 .. n - 1:
    k = ((s[i] - 'a') + d[i]) mod 26   // non-negative
    result += 'a' + k
return result
```

The prefix sum invariant is that `d[i]` equals the sum of deltas of all ranges covering `i`: each range contributes at `l` and cancels at `r + 1`, so it is counted exactly for indices in `[l, r]`. Shifting is addition modulo 26, which is associative and commutative, so applying the net shift once is identical to applying the individual shifts in any order. The non-negative modulo keeps the result in `[0, 25]`, which handles backward wrap from `'a'` to `'z'` and forward wrap from `'z'` to `'a'`.

## Complexity

- **Time:** `O(n + m)` - one pass to record shifts, one to prefix, one to build the answer.
- **Space:** `O(n)` for the difference array and the result.

## Edge cases

- `direction = 0` contributes `-1`, not 0.
- Overlapping shifts can cancel to a net 0, leaving a character unchanged.
- `r = n - 1` writes the cancellation at index `n`, so the array must have length `n + 1`.
- Forward wrap: `'z'` shifted by 1 is `'a'`; backward wrap: `'a'` shifted by 1 is `'z'`.
- Large negative net shifts need a mathematical (non-negative) modulo; languages whose remainder keeps the dividend's sign must normalize.
