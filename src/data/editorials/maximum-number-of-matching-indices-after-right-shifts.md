Two arrays of equal length; a right shift moves `nums1[i]` to `(i + 1) % n`, and any number of shifts may be applied. Return the maximum number of positions where the shifted `nums1` equals `nums2`. The length is at most 3000, so the intended solution is deliberately simple. The naive trap is to simulate shifts one at a time while patching a running match count - easy to get wrong at the wrap-around - or to assume the shift direction matters; since every rotation is tried, it does not.

## The key observation

A right shift is a cyclic rotation, and `n` shifts bring the array back to itself, so there are only `n` distinct arrangements to examine. For shift count `k`, position `i` compares `nums1[(i + k) % n]` with `nums2[i]`. Trying every `k` costs `O(n^2)` - about nine million comparisons at `n = 3000`, comfortably fast.

## Approach

For each `k` from `0` to `n - 1`, count matches over all `i` using modular indexing, and keep the best. The reference indexes `nums1[(i + k) % n]`; indexing `(i - k) % n` describes the opposite direction but visits the same set of rotations.

```text
ans = 0
for k in 0..n-1:
    t = 0
    for i in 0..n-1:
        if nums1[(i + k) % n] == nums2[i]:
            t += 1
    ans = max(ans, t)
return ans
```

Every reachable array is `nums1` rotated by some amount, and rotations by `k` and `k + n` coincide, so the `n` values of `k` cover all possibilities exactly. The inner loop compares each position of the rotated array with `nums2`, so `t` is the matching-index count for that rotation, and the maximum over all rotations is the answer.

## Complexity

- **Time:** `O(n^2)` - `n` rotations of `n` comparisons.
- **Space:** `O(1)` extra.

## Edge cases

- `n = 1`: the only rotation is the array itself; answer `1` if the elements are equal, else `0`.
- All elements equal: every rotation matches fully, answer `n`.
- Repeated values: several shifts can give the same count; taking the maximum is unaffected.
- No shift produces a match: `0`.
- The index must wrap with `% n`; using `i + k` without it is the classic off-by-one.
- Shift counts beyond `n` are redundant and never need to be simulated.
