An index is balanced when the sum of elements strictly to its left equals the product of elements strictly to its right, with an empty left side counting as 0 and an empty right side as 1. The array reaches `10^5` elements with values up to `10^9`, so precomputing prefix sums is natural, but precomputing suffix products overflows immediately - and the naive trap is doing exactly that with 64-bit arithmetic.

## The key observation

With all values at least 1, the left sum strictly increases with the index while the right product is non-decreasing as you move left. Once the running product catches up to the remaining left sum, no smaller index can ever balance again - the gap only widens. That makes a right-to-left sweep with an early break both overflow-safe and fast.

## Approach

Start with `s` equal to the total sum and `p` equal to 1. Sweep `i` from the last index down to 0: subtract `nums[i]` from `s` so `s` becomes the sum strictly left of `i`, check `s == p` where `p` is the product strictly right of `i`, then fold `nums[i]` into `p` and break as soon as `p >= s`. Return the first match, else -1. The 64-bit versions guard the multiply with an overflow check, but the `p >= s` break makes it defensive: with values at least 1, an overflowing product already exceeds any feasible left sum.

```text
smallestBalancedIndex(nums):
    s = sum of all elements
    p = 1
    for i from length(nums) - 1 down to 0:
        s -= nums[i]          # s is now the left sum
        if s == p:
            return i
        p *= nums[i]          # p is now the right product for i - 1
        if p >= s:
            break
    return -1
```

The invariant is that at index `i`, `s` is the left sum and `p` the right product, and the break condition is sound: for every `j < i`, the left sum satisfies `s_j < s` (values are at least 1, so subtracting more only shrinks it) while the right product satisfies `p_j >= p >= s > s_j`, so equality is impossible below `i`. The sweep returns the first balanced index it meets from the right, and by the same monotonicity argument at most one balanced index can exist - left sums increase strictly with the index while right products do not decrease moving left - so "first found" and "smallest" coincide. The check happens before folding `nums[i]` into `p`, keeping `p` strictly-right.

## Complexity

- **Time:** `O(n)` worst case for the sum; the sweep runs until the break, at most one pass.
- **Space:** `O(1)`.

## Edge cases

- `[2, 1, 2]`: index 1 balances - left 2, right 2.
- `[2, 8, 2, 2, 5]`: index 2 balances with left 10 and right `2 * 5 = 10`.
- `[1]`: left is 0, right is 1, so -1 - the empty-side defaults matter.
- Trailing 1's: the product stalls at 1 while the sum shrinks, so late indices are checked cheaply.
- Large products: the break fires before any 64-bit overflow can occur, given values of at least 1.