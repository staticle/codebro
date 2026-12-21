Versions `1..n` are either good or bad, and once a version is bad every later one is bad. Find the first bad version using only the `isBadVersion(version)` API, minimizing calls. The monotonicity - a prefix of good versions followed by a suffix of bad ones - is the constraint that matters. The naive trap is a linear scan, which needs up to `n` calls with `n` as large as `2^31 - 1`. A second trap is computing the midpoint as `(left + right) / 2` in a fixed-width language, where the sum overflows before the division.

## Approach

Binary search for the boundary between the two runs. Keep `left = 1` and `right = n`, and while `left < right` query the midpoint `mid = (left + right) >> 1`:

- If `isBadVersion(mid)` is true, the first bad version is at most `mid`, so set `right = mid`.
- Otherwise `mid` and everything before it is good, so set `left = mid + 1`.

When the window collapses to one version, return `left`.

```text
left, right = 1, n
while left < right:
    mid = (left + right) >> 1
    if isBadVersion(mid):
        right = mid
    else:
        left = mid + 1
return left
```

The invariant is that the first bad version always lies in `[left, right]`. It holds initially. A true answer at `mid` keeps it because the boundary cannot be to the right of a bad version; a false answer keeps it because every version up to `mid` is good. Each iteration shrinks the window - `right` becomes `mid < old right` or `left` becomes `mid + 1 > old left` - so the loop terminates, and when `left == right` the invariant forces that single version to be the answer. The predicate is never queried outside `1..n`.

## Complexity

- **Time:** `O(log n)` calls to `isBadVersion`, at most 31 for the largest `n`.
- **Space:** `O(1)` - two indices.

## Edge cases

- `n = 1`: the loop does not run and returns 1, the only version.
- The first version is bad: every query is true and `right` walks down to 1.
- Only the last version is bad: every query is false and `left` walks up to `n`.
- `n = 2^31 - 1`: `left + right` can exceed a signed 32-bit integer in Java or C++; `left + (right - left) / 2` avoids it.
- The problem guarantees at least one bad version, so no "not found" result is needed.
