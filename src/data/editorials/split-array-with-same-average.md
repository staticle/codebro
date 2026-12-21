We must move every element into one of two non-empty arrays `A` and `B` with `average(A) == average(B)`. With `n` up to 30 there are `2^30` partitions - too many - and comparing averages directly invites floating-point error.

## The key observation

Since the total average is the weighted average of the two averages, `average(A) == average(B)` holds exactly when `average(A)` equals the average of the whole array. Clearing denominators, `sum(A) / |A| == total / n` becomes `sum(A) * n == total * |A|`, that is, `sum over A of (v * n - total) == 0`. The partition question becomes: is there a non-empty proper subset with transformed sum zero? With `n <= 30` that is answered by meet-in-the-middle over two halves of at most 15 elements each.

## Approach

- `n == 1` returns `false` - no non-empty split exists.
- Replace each value with `v * n - total`.
- Enumerate every non-empty subset of the first half. If its sum is `0`, return `true`; record the sum in a set.
- Enumerate every non-empty subset of the second half. If its sum is `0`, return `true`; if it is not the full second half and its negation is in the set, return `true`.
- Otherwise return `false`.

```text
if n == 1: return false
total = sum(nums)
nums[i] = nums[i] * n - total
m = n / 2
left = set()
for mask = 1 .. 2^m - 1:
    t = sum of nums[j] for bits set in mask
    if t == 0: return true
    left.add(t)
for mask = 1 .. 2^(n-m) - 1:
    t = sum of nums[m+j] for bits set in mask
    if t == 0: return true
    if mask != 2^(n-m) - 1 and -t in left: return true
return false
```

A zero transformed sum for a subset `A` means `average(A)` equals the global average, and since its complement is non-empty and has the same average, it is a valid split. Any valid split is found: if its right-half part `Q` is a non-empty proper subset, the pair `(P, Q)` is checked directly; if `Q` is empty or the full right half, then the complementary left part is a non-empty subset with sum zero, so the first loop catches it - unless `A` is the whole array, which the full-mask guard excludes exactly. Hence the algorithm returns `true` iff a valid split exists.

## Complexity

- **Time:** `O(n * 2^(n/2))` - each subset sum is computed bit by bit over half the array, and set membership is expected `O(1)`.
- **Space:** `O(2^(n/2))` for the set of left-half sums.

## Edge cases

- `n = 1`: always `false`.
- `[3, 1]`: transformed `[2, -2]`, no match - `false`.
- All zeros: the first non-empty subset already sums to `0` - `true`.
- Duplicates and zeros mixed in: handled by the subset enumeration.
- A valid split that puts exactly one half on each side: found by the first loop, since that half's transformed sum is `0`.
