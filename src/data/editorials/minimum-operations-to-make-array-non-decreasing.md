Each operation picks a subarray and adds a positive integer `x` to every element in it; the goal is to make the array non-decreasing while minimizing the sum of the `x` values (not the number of operations). With $n$ up to $10^5$, any per-operation simulation or range-update structure is overkill - the answer collapses to a simple sum over adjacent pairs.

## The key observation

An operation on `[l..r]` adds `x` uniformly, so the gap `g_j = nums[j+1] - nums[j]` changes only for the two gaps touching the range: an operation starting at `j+1` raises `g_j` by `x`; operations straddling it or ending before it leave it untouched, and one ending at `j` lowers it. A descent `nums[j] > nums[j+1]` with deficit `d = nums[j] - nums[j+1]` therefore can only be repaired by operations that start exactly at index `j+1`, and together they must contribute at least `d` to the total sum of `x`. Deficits of different descents are repaired by disjoint sets of starting positions, so the sum of all deficits is a lower bound - and it is achievable: one suffix operation `[j+1..n-1]` with `x = d` per descent, since adding uniformly to a suffix leaves all interior gaps unchanged and fixes the gap at `j`.

## Approach

- Walk adjacent pairs and add `max(nums[i] - nums[i+1], 0)` for each.
- Return the sum.

```text
ans = 0
for (a, b) in adjacent pairs of nums:
    if a > b:
        ans += a - b
return ans
```

The invariant is that each term accounts for exactly one independent gap: a pair with `a <= b` is already non-decreasing and needs nothing, while a pair with `a > b` owes `a - b`, payable only from the start at `b`'s index. The construction realizes the bound with one operation per descent, so no schedule can do better, and the sum over pairs is both the lower bound and the achievable cost. Equal neighbors contribute zero, which is correct because non-decreasing allows ties.

## Complexity

- **Time:** $O(n)$ - one pass over adjacent pairs.
- **Space:** $O(1)$.

## Edge cases

- Already non-decreasing: every term is `0`, answer `0`.
- Plateaus: `a == b` contributes nothing; non-decreasing permits equality.
- Single element: no pairs, answer `0`.
- `[3, 3, 2, 1]`: deficits `1` and `1`, answer `2` - two operations, matching the sum.
- Totals up to about $10^{14}$ ($10^5$ descents of size $10^9$): use 64-bit integers in typed languages.