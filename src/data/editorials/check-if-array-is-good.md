An array is good when it is a permutation of `base[n] = [1, 2, ..., n - 1, n, n]`: every value from `1` to `n - 1` exactly once, and `n` twice. The length is the only thing that pins down `n`, so `n = nums.length - 1` is forced. Values are bounded (at most 200) and the array has at most 100 entries. The naive trap is sorting and comparing against a freshly built `base[n]`: that works but allocates a second array for nothing and invites an off-by-one when `n = 1`. A subtler trap is checking only that the maximum equals `n` - `[1, 2, 3]` has maximum 3 but is not good.

## Approach

Count occurrences first, then verify the two defining properties:

1. `n = nums.length - 1`.
2. `n` occurs exactly twice.
3. Every value `1 .. n - 1` occurs exactly once.

```text
isGood(nums):
    n = length(nums) - 1
    cnt = counts of every value in nums
    if cnt[n] != 2:
        return false
    for i in 1 .. n - 1:
        if cnt[i] != 1:
            return false
    return true
```

The reference implementations that use a map check `cnt[i]` for truthiness instead of equality with one; the fixed-size array versions check `cnt[i] == 1`. Both are correct, and the reason is the invariant below: the array already has exactly `n + 1` slots, so presence and exactly-once coincide.

The invariant is that the checks pass if and only if the multiset of `nums` equals the multiset of `base[n]`. One direction is immediate: a permutation of `base[n]` has `n` twice and each smaller value once. Conversely, if `n` appears twice and each of the `n - 1` values appears at least once, that accounts for `2 + (n - 1) = n + 1` elements - the full length - so nothing else can be present and each smaller value appears exactly once. Hence `nums` is a permutation of `base[n]`. Values larger than `n` are ruled out by the same counting argument, and `n = 0` (a one-element array) fails because `cnt[0]` is zero.

## Complexity

- **Time:** `O(n)` - one pass to count, one pass over `1 .. n - 1`.
- **Space:** `O(n)` for a map, or `O(1)` with a 201-entry array since values are bounded by 200.

## Edge cases

- `[1, 1]`: `n = 1`, `cnt[1] == 2`, the loop is empty - good, matching `base[1]`.
- A single element: `n = 0`, `cnt[0] == 0` - always false.
- `[1, 2, 3]`: maximum is 3 but `cnt[3] == 1` - false.
- `[1, 2, 2]`: `n = 2`, `cnt[2] == 2`, `cnt[1] == 1` - good.
- `[1, 1, 2]`: `cnt[2] == 1` - false.
- `[1, 1, 3, 3]`: `n = 3`, `cnt[3] == 2`, but `cnt[2] == 0` - false.
- Order never matters - only counts do.
