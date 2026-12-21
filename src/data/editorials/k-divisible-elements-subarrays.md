Count the distinct non-empty subarrays of `nums` that contain at most `k` elements divisible by `p`. With `n <= 200` there are only `O(n^2)` subarrays, so enumeration is affordable; the trap is counting occurrences instead of distinct values. In the first example `[2]` appears at three different positions but must be counted once. A second trap is forgetting that the number of divisible elements only grows as a subarray extends, so invalid suffixes can be cut off early.

## Approach

For each start `i`, extend the end `j` to the right while maintaining:

- `cnt`, the number of elements in `nums[i..j]` divisible by `p`.
- A rolling fingerprint of the subarray, computed with two polynomial hashes so that distinct subarrays almost never share a key.

The moment `cnt` exceeds `k`, stop extending: every longer subarray starting at `i` still contains those same elements plus more, so its count is at least `cnt > k`, and none of them can be valid. Each surviving `(i, j)` is inserted into a set, and the answer is the set size.

```text
seen = set()
base1, base2 = 131, 13331
mod1, mod2 = 10^9 + 7, 10^9 + 9
for i in 0..n-1:
    h1 = h2 = cnt = 0
    for j in i..n-1:
        if nums[j] % p == 0:
            cnt += 1
        if cnt > k:
            break
        h1 = (h1 * base1 + nums[j]) % mod1
        h2 = (h2 * base2 + nums[j]) % mod2
        seen.add((h1, h2))
return len(seen)
```

Every valid subarray `[i, j]` is visited exactly once: when the outer loop is at `i`, the count along `i..j` never exceeds `k` at or before `j` (it is a prefix sum of a non-negative indicator), so the inner loop cannot have broken earlier. The break is safe by the monotonicity above. Equal subarrays produce equal fingerprints, so the set holds one entry per distinct subarray value; with two independent moduli around `10^9` the chance of a collision is negligible. An exact alternative for this constraint range is to store the tuples themselves, which trades speed for certainty.

## Complexity

- **Time:** `O(n^2)` - each start extends at most `n` positions with `O(1)` work per step.
- **Space:** `O(n^2)` for the set of fingerprints (up to `n(n+1)/2` entries).

## Edge cases

- `p = 1`: every element is divisible, so only subarrays of length at most `k` are valid.
- `k >= n`: every subarray qualifies, and the answer is the number of distinct subarrays.
- No element divisible by `p`: all `n(n+1)/2` subarrays qualify.
- A single element: it is counted once whether or not it is divisible (as long as `k >= 1`).
- Repeated values at different positions, like `[2, 3, 2]`: `[2]` is counted once.
- The reference combines the two hashes into one 64-bit key (`h1 << 32 | h2`), so the set stores a single integer per subarray.
