Given an array sorted in increasing order and a target `s`, return any two elements that sum to `s`, as a two-element array. A hash set gives `O(n)` time but `O(n)` space and ignores the sorting; binary-searching each complement is `O(n log n)`. Because the array is sorted, two pointers from the ends settle it in `O(n)` time and `O(1)` space - that is what the reference does.

## Approach

Start with `l = 0` and `r = n - 1`. Compare `nums[l] + nums[r]` with `target`:

- Equal: return `[nums[l], nums[r]]`.
- Too large: the right end is the problem - `nums[r]` paired with any index `>= l` is at least this sum, so `nums[r]` cannot belong to any valid pair; decrement `r`.
- Too small: symmetrically, `nums[l]` paired with any index `<= r` is at most this sum, so `nums[l]` is unusable; increment `l`.

```text
l, r = 0, len(nums) - 1
while l < r:
    s = nums[l] + nums[r]
    if s == target: return [nums[l], nums[r]]
    if s > target: r -= 1
    else: l += 1
```

The invariant is that if any valid pair exists in the original array, one exists fully inside `[l, r]`. Initially that is the whole array. When the sum is too large, no pair `(l', r)` with `l' >= l` can work, so dropping `r` preserves the invariant; when the sum is too small, no pair `(l, r')` with `r' <= r` can work, so dropping `l` does too. Since `l` and `r` move monotonically toward each other, the loop terminates; a match is returned immediately and is valid by the equality test. The original problem guarantees a solution exists, so the loop never falls through; if it did (no pair), the reference function implicitly returns nothing.

## Complexity

- **Time:** `O(n)` - each step moves one pointer, and `l` and `r` cross after at most `n` steps.
- **Space:** `O(1)` - two indices.

## Edge cases

- Exactly two elements: a single comparison decides.
- Several valid pairs: whichever the sweep meets first is returned - any is accepted.
- The pair uses both ends: found on the first comparison.
- Repeated values (e.g. `[1, 1, 2]` with target 2): `l < r` still allows `[1, 1]`.
- The answer may be returned in either order; the output format accepts both.
- Values up to 10^6 and `n` up to 10^5: the sum stays small, no overflow in 32-bit arithmetic.
