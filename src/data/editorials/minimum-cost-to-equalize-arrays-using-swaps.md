You are given two arrays `nums1` and `nums2` of length `n` (`n <= 8 * 10^4`). Swapping two indices within one array is free; swapping `nums1[i]` with `nums2[i]` costs 1. Make the arrays identical with minimum cost, or return -1. The trap is to think about positions: free swaps let each array be rearranged arbitrarily, so only the multiset of values matters, and a cost-1 swap merely exchanges one element between the two arrays.

## The key observation

Free in-array swaps mean the arrays can be sorted into any order, so the goal reduces to making the two multisets equal. The total count of each value across both arrays is invariant under every operation, so identical arrays require every value to occur an even number of times in total. After cancelling matched copies, the surplus of each value sits entirely in one array; each cost-1 cross-swap removes one surplus copy from each side, and surpluses are even, so the minimum cost is half the total surplus.

## Approach

1. Build `cnt2` as the multiset of `nums2`.
2. For each `x` in `nums1`, cancel one copy from `cnt2` if available; otherwise add `x` to `cnt1`.
3. `cnt1` and `cnt2` now hold the surplus counts of `nums1` and `nums2`.
4. If any surplus count is odd, return -1; otherwise the cost is `sum(cnt1[v] / 2)`.

```text
minCost(nums1, nums2):
    cnt2 = Counter(nums2); cnt1 = Counter()
    for x in nums1:
        if cnt2[x] > 0: cnt2[x] -= 1
        else: cnt1[x] += 1
    ans = 0
    for v in cnt1:
        if v is odd: return -1
        ans += v // 2
    for v in cnt2:
        if v is odd: return -1
    return ans
```

The cancellation pass is exact: a value's total count is even exactly when its two surpluses are both even, so the parity checks are the feasibility condition. Each cross-swap moves one surplus element from `nums1` to `nums2` and one back, resolving one unit of surplus on each side; since every surplus is even, surplus elements can always be paired across the two sides, and the minimum number of swaps is the total surplus divided by two.

## Complexity

- **Time:** `O(n)` - one pass per array plus the surplus scans.
- **Space:** `O(n)` for the hash maps.

## Edge cases

- Identical multisets: cost 0.
- Some value with odd total count: -1.
- `n == 2` with swapped values: free in-array swaps fix it, cost 0.
- Surplus confined to one array: the other array's surplus is empty, and the cost is still half the total surplus.