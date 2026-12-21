Given an array, decide whether some pattern of length `m` appears `k` or more times consecutively without overlap. A pattern is just a subarray, and its repetitions must be back to back. The naive check compares every possible start against every repetition, `O(n * m * k)`. The reference observes that consecutive repetition is exactly a periodicity condition, so one left-to-right pass suffices.

## Approach

- Reject immediately if the array is shorter than `m * k`.
- A block starting at `p` is `k` copies of length `m` iff `arr[p+t] == arr[p+m+t]` for every `t < (k-1)*m`. Those are `(k-1)*m` consecutive comparisons of the form `arr[i] == arr[i-m]`, for `i` from `p+m` to `p+km-1`.
- Scan `i` from `m` to `n-1`, tracking `run`, the length of the current streak of consecutive equalities: increment when `arr[i] == arr[i-m]`, reset to `0` otherwise. Return `true` as soon as `run` reaches the target `(k-1)*m`.

```text
if len(arr) < m*k: return false
target = (k-1)*m
run = 0
for i = m to len(arr)-1:
    if arr[i] == arr[i-m]:
        run += 1
        if run == target: return true
    else:
        run = 0
return false
```

When `run` reaches the target at index `i`, the `km` elements ending at `i` have period `m`: each position equals the one `m` earlier throughout the block, which forces it to be `k` identical consecutive copies of its first `m` values. Conversely, if `k` copies start at `p`, every comparison from `p+m` through `p+km-1` succeeds, so the streak reaches the target no later than `i = p+km-1`. The early length check is necessary because otherwise no such block fits. A mismatch resets the streak because a repeating block cannot span a position that differs from its counterpart `m` earlier.

## Complexity

- **Time:** `O(n)` - each index is compared once.
- **Space:** `O(1)` - only the running streak and the target.

## Edge cases

- `n < m*k`: impossible, rejected up front.
- `n == m*k`: the whole array must be the repeated pattern.
- `k = 2`: the target is a single run of `m` equalities.
- `m = 1`: counts consecutive equal values.
- A repetition longer than `k`: the streak exceeds the target, and the early return is still correct.
- Overlapping patterns do not count, which the period condition enforces naturally.
