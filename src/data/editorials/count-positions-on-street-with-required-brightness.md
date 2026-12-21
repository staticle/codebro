A street has `n` positions `0..n-1`, and each lamp `[position, range]` illuminates the inclusive interval `[max(0, position-range), min(n-1, position+range)]`. The brightness of a position is the number of lamps covering it, and `requirement[i]` is the minimum brightness position `i` needs. Count the positions that meet their requirement. With `n` and the number of lamps both up to `10^5`, the naive approaches - looping over all lamps for each position, or expanding each lamp's range position by position - are `O(n * lights)` and too slow in the worst case. A second trap is forgetting to clamp intervals at the street's ends.

## Approach

Use a difference array of size `n + 1`. For each lamp, clamp its interval to `[i, j]` inside the street, add `1` at `d[i]` and subtract `1` at `d[j+1]`. A prefix sum over `d` then gives the brightness at each position; count positions where the running sum is at least `requirement[i]`.

```text
d = [0] * (n + 1)
for (p, r) in lights:
    i = max(0, p - r)
    j = min(n - 1, p + r)
    d[i] += 1
    d[j + 1] -= 1

cur = 0
ans = 0
for i in 0..n-1:
    cur += d[i]
    if cur >= requirement[i]:
        ans += 1
return ans
```

The invariant is that after all updates, the prefix sum `d[0] + ... + d[i]` equals the number of lamps whose clamped interval contains `i`: each lamp contributes `+1` exactly at its first covered position and `-1` exactly one past its last, so inside the interval it is counted once and outside it cancels. Clamping is what makes the interval representation agree with the definition - a lamp never lights positions off the street - and the sentinel slot `n` absorbs the `-1` of a lamp reaching the last position without a bounds check. Comparing the running sum with `requirement[i]` is then literally the definition of "meets the requirement".

## Complexity

- **Time:** `O(n + lights)` - one pass over the lamps, one over the street.
- **Space:** `O(n)` for the difference array.

## Edge cases

- `n = 1`: the only lamp covers position 0; compare with `requirement[0]`.
- A lamp whose range reaches past either end is clamped.
- Several lamps at the same position simply add up.
- `requirement[i] = 0` is always satisfied.
- `range = 0` lights exactly one position.
- Brightness is at most the number of lamps (`10^5`), which fits a 32-bit integer.
