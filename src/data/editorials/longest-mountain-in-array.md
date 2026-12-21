A mountain subarray is contiguous, has length at least 3, strictly increases up to some peak and strictly decreases afterwards. Find the longest one, or return 0.

Checking every subarray is cubic, and expanding from every peak is quadratic on a sawtooth array. The traps are equal neighbors - `[1,2,2,1]` is not a mountain because both slopes must be strict - and one-sided runs: a strictly increasing or strictly decreasing array contains no mountain at all.

## The key observation

For a peak at `i`, the best mountain with that peak is the longest strictly increasing run ending at `i` glued to the longest strictly decreasing run starting at `i`, sharing `i` once. Both can be precomputed in linear time.

## Approach

The reference builds two arrays:

- `f[i]`: length of the longest strictly increasing run ending at `i`. Scan left to right: `f[i] = f[i-1] + 1` when `arr[i] > arr[i-1]`, else 1.
- `g[i]`: length of the longest strictly decreasing run starting at `i`. Scan right to left: `g[i] = g[i+1] + 1` when `arr[i] > arr[i+1]`, else 1.

Then scan from the right: whenever `arr[i] > arr[i+1]` (so `g[i] >= 2`) and `f[i] > 1` (a real left slope), update the answer with `f[i] + g[i] - 1`.

```text
f = [1]*n
for i in 1..n-1:
    if arr[i] > arr[i-1]: f[i] = f[i-1] + 1
g = [1]*n
ans = 0
for i in n-2 down to 0:
    if arr[i] > arr[i+1]:
        g[i] = g[i+1] + 1
        if f[i] > 1: ans = max(ans, f[i] + g[i] - 1)
return ans
```

Every mountain has a unique peak `i` with at least one element on each side, so its length is at most `f[i] + g[i] - 1`: the left arm is a strictly increasing run ending at `i`, and the right arm is a strictly decreasing run starting at `i`. Conversely, when `f[i] > 1` and `g[i] > 1`, the increasing run ending at `i` followed by the decreasing run starting at `i` is itself a valid mountain of exactly `f[i] + g[i] - 1` elements - strictness carries over from the run definitions, and the peak is shared once. Taking the maximum over all peaks therefore gives the longest mountain. The scan evaluates `i` only where `arr[i] > arr[i+1]`, which guarantees `g[i] >= 2`; `f[i] > 1` is checked explicitly.

## Complexity

- **Time:** $O(n)$ - three linear scans.
- **Space:** $O(n)$ for `f` and `g`. The follow-up asks for one pass and $O(1)$ space, which is possible by walking up and down slopes with counters; the reference trades that for two simple arrays.

## Edge cases

- `arr = [2,2,2]` - no strict slope, 0.
- Strictly increasing or strictly decreasing - one slope is missing, 0.
- `n < 3` - no mountain can fit, 0.
- A plateau at the peak, `[1,2,2,1]` - neither 2 is a strict peak, 0.
- A valley between two peaks, `[1,3,2,4]` - the best is `[1,3,2]`, length 3.
- A mountain touching an array end, `[0,2,1]` - length 3.
