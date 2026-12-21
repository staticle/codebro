You are given at most 13 integers between -9 and 9 and must choose a non-empty subset whose product is as large as possible. The bound `nums.length <= 13` is the key constraint: there are only $2^{13} - 1 = 8191$ non-empty subsets, so exhaustive enumeration is cheap and exact. The naive trap is a sign-based greedy - multiply every non-zero, drop the negative closest to zero when the count of negatives is odd, keep a zero as a fallback - which is easy to get subtly wrong for all-negative arrays, arrays containing zero, and single-element cases.

## Approach

Enumerate every non-empty subset with a bitmask. Mask `0` is skipped because a group must contain at least one student; each mask from `1` to `(1 << n) - 1` encodes one subset, bit `j` meaning `nums[j]` is included. For every mask multiply the selected values and keep the running maximum.

Start the answer at negative infinity rather than `1`. With `nums = [-4]` the only group has strength `-4`, and a `1` initial value would wrongly return `1` - the strength of the empty subset, which is not allowed. All products fit comfortably in a 64-bit integer ($9^{13}$ is about $2.5 \cdot 10^{12}$), and in JavaScript they stay below $2^{53}$, so no special overflow handling is needed.

```text
ans = -infinity
for mask from 1 to (1 << n) - 1:
    product = 1
    for j from 0 to n - 1:
        if (mask >> j) & 1:
            product *= nums[j]
    ans = max(ans, product)
return ans
```

Every non-empty group of indices is exactly one mask, and every mask selects exactly one non-empty group, so the loop evaluates the strength of every legal group exactly once. `ans` is updated with the maximum over all of them, so it ends as the maximum strength. Since the maximum ranges over the same finite set the problem allows, the returned value is optimal.

## Complexity

- **Time:** $O(n \cdot 2^n)$ - $2^n - 1$ masks, each scanned in $O(n)$; at $n = 13$ that is at most about $10^5$ multiplications.
- **Space:** $O(1)$ beyond the input array.

## Edge cases

- `nums = [-4]`: one subset, answer `-4` - the reason `ans` starts below every possible product.
- All values negative with an odd count, e.g. `[-6,-7,-4]`: the best subset drops one negative, answer `42`.
- A zero among negatives, e.g. `[-2,0]`: the best non-empty group is `0`, better than any negative product.
- Repeated values: subsets are distinguished by index, but equal products do not affect the maximum.
- `n = 13` with mixed signs: still only 8191 masks, each product at most $9^{13}$.
