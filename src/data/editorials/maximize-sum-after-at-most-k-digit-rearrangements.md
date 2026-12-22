At most `k` elements of the array may have their decimal digits permuted arbitrarily; maximize the total sum. With `n` up to `10^5` and values up to `10^9`, the naive trap is spending operations on the largest numbers: what matters is the improvement each element would get, and some large number may already be optimal while a smaller one gains a lot.

## The key observation

Operations are independent across elements. The best rearrangement of `x` is simply its digits sorted descending - that is the largest number with the same multiset of digits, and trailing zeros are harmless. Call it `f(x)`; since `x` itself is one such arrangement, `f(x) >= x`, so every gain `f(x) - x` is non-negative. With `k` operations, pick the `k` largest gains.

## Approach

- For each `x`, count its digits and rebuild the number from digit 9 down to 0 to get `f(x)`.
- Sort the indices by `f(nums[i]) - nums[i]` descending.
- Sum `f(nums[i])` for the first `k` indices and `nums[i]` for the rest.

```text
for x in nums:
    cnt[digits of x] += 1
    t[x] = digits 9..0 repeated by cnt, concatenated
ids = indices sorted by t[i] - nums[i] descending
ans = sum(t[i] if rank < k else nums[i] for i with rank in ids)
return ans
```

Each element needs at most one operation: after `f(x)` is applied, no rearrangement can do better because the descending order is already maximal, so an optimal solution uses a subset of elements, each once. Gains contribute independently to the total, so choosing the `k` largest gains is optimal by exchange - if an unchosen element has a larger gain than a chosen one, swapping which element gets the operation does not decrease the sum. Elements beyond the top `k` stay untouched.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n * 10)` to build the rearrangements.
- **Space:** `O(n)` for the rearranged values and index order.

## Edge cases

- `k = n`: every element is rearranged.
- Single-digit numbers: `f(x) = x`, gain 0, harmless.
- Numbers containing zeros, e.g. `102 -> 210` and `90 -> 90`: descending order keeps zeros at the end, so no digit is lost.
- Ties in gain: any order among equal gains gives the same sum.
- The total reaches `10^5 * 10^9`, so accumulate in 64 bits.
- All gains zero: the answer is the original sum.
