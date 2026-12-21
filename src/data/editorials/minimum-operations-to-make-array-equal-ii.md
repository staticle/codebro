Each operation picks two indices and moves `k` from one to the other (`+k` at `i`, `-k` at `j`). Find the minimum number of operations to turn `nums1` into `nums2`, or `-1`. With `n` up to `10^5` the trap is simulation or greedy index matching: the operation's invariants decide feasibility before any matching matters.

## The key observation

An operation preserves the total sum and changes each entry by a multiple of `k`. Therefore a solution requires `sum(nums1) == sum(nums2)` and `nums1[i] - nums2[i]` divisible by `k` at every index. These conditions are also sufficient: whenever one index has surplus and another has deficit, a single operation moves exactly `k` from the former to the latter. Each operation fixes one unit of deficit and one of surplus, so the minimum is the total deficit, provided it equals the total surplus.

## Approach

Scan the pairs. For a differing index with difference `d = nums1[i] - nums2[i]`: if `k == 0` or `d % k != 0`, return `-1`; otherwise `t = d / k` units are involved. If `t < 0` the index needs `-t` units added (accumulate `a`); if `t > 0` it can give `t` units (accumulate `b`). Return `a` if `a == b`, else `-1`. When `k == 0` the operation does nothing, so any differing index is impossible while an already equal array needs zero operations.

```text
a = 0    # units that must be added somewhere
b = 0    # units that must be removed somewhere
for x, y in zip(nums1, nums2):
    if x == y: continue
    if k == 0 or (x - y) % k != 0: return -1
    t = (x - y) // k
    if t < 0: a += -t
    else: b += t
return a if a == b else -1
```

Necessity: every operation adds `k` to one entry and subtracts `k` from another, so it preserves the total and keeps every entry congruent to its start modulo `k`; a target with a different sum or a non-multiple difference is unreachable. Sufficiency: if all differences are multiples of `k` and the total is preserved, then `a == b`; repeatedly move one unit from an index with surplus to an index with deficit - each move is a legal operation, and after `a` of them every entry matches. Optimality: each operation reduces the total deficit by at most one unit, so at least `a` operations are required, and the construction uses exactly `a`.

## Complexity

- **Time:** `O(n)` - one pass over the pairs.
- **Space:** `O(1)`.

## Edge cases

- `k = 0`: the operation is a no-op; returns `0` for equal arrays and `-1` otherwise.
- Already equal arrays: `a = b = 0`, returns `0`.
- One index differs: the totals cannot balance, so `a != b` and the answer is `-1`.
- Totals differ while every difference is divisible by `k` (the second example with `k = 1`): the `a == b` check catches it.
- Negative differences: a non-zero remainder is non-zero in every language (only its sign varies), so the test is portable.
- Large totals: `a` and `b` can reach `n * 10^9`, so accumulate in 64 bits.
