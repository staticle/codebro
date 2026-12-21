An array is beautiful when it is a permutation of `1..n` and no index `k` strictly between `i` and `j` satisfies `2 * nums[k] == nums[i] + nums[j]` - that is, no three-term arithmetic progression whose middle element sits between the other two. With $n \le 1000$, searching over permutations is impossible, and even checking random permutations is hopeless because the condition constrains every pair.

## The key observation

Split values by parity. If `a` is a beautiful array over `1..m`, then `2a - 1` is beautiful (all odd) and `2a` is beautiful (all even): scaling and shifting preserve the arithmetic-progression relation, and it stays injective. If an odd value and an even value are the endpoints, their sum is odd while every `2 * nums[k]` is even, so no valid middle can exist across the two halves. Concatenating odds then evens therefore stays beautiful.

## Approach

Recursively build a beautiful array of size `n`:

```text
beautiful(n):
    if n == 1: return [1]
    left  = beautiful((n + 1) / 2)   # ceil
    right = beautiful(n / 2)         # floor
    return [2*x - 1 for x in left] + [2*x for x in right]
```

The left half has `ceil(n/2)` values mapped to odd numbers `1, 3, ..., 2*ceil(n/2)-1`, which never exceed `n`; the right half has `floor(n/2)` values mapped to `2, 4, ..., 2*floor(n/2)`, also at most `n`. Together they use each integer in `1..n` exactly once.

## Correctness

By induction on `n`. The result is a permutation of `1..n` by the counting above. Consider any `i < k < j` with values `x, y, z`. If all three indices lie in the same half, the half is beautiful by induction and the scaling is affine, so `2y == x + z` fails. The halves are contiguous, so if `i` and `j` are both in one half, `k` is in that half too. The only remaining case has the endpoints in different halves: then `x + z` is odd (one odd, one even) while `2y` is even, so the equality is impossible. Hence no bad triple exists.

## Complexity

- **Time:** `O(n log n)` - the recurrence `T(n) = T(ceil n/2) + T(floor n/2) + O(n)` sums `O(n)` work per level over `O(log n)` levels.
- **Space:** `O(n)` auxiliary - lists at any recursion level total `O(n)`, plus `O(log n)` stack frames; the returned array itself is `O(n)`.

## Edge cases

- `n = 1`: base case returns `[1]`.
- `n = 2`: returns `[1, 2]`.
- `n = 3`: returns `[1, 3, 2]`.
- `n = 4`: returns `[1, 3, 2, 4]`.
- Odd `n`: the left half is one larger, so the last odd value is exactly `n`.
- Even `n`: the left half ends at `n-1` and the evens reach `n`.
- `n = 1000`: recursion depth is about ten, so no stack concern.
