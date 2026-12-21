The two arrays hold values from 1 to 6, and one operation changes any single value to any value in 1..6. We need the minimum number of changes so the sums match, or -1 if impossible. Searching over assignments is hopeless with up to `10^5` elements; what matters is not *which* elements change but *how much each change can move the difference*. The trap is to pick a guessed target sum and push elements toward it - the target is unknown, and only the gap between the sums matters.

## The key observation

Assume `sum(nums1) <= sum(nums2)` (swap otherwise - the problem is symmetric) and let `d = sum(nums2) - sum(nums1)`. Only two kinds of changes shrink `d`: raising an element of `nums1`, with maximum effect `6 - v`, or lowering an element of `nums2`, with maximum effect `v - 1`. One operation can achieve any effect up to that maximum, since `v` can be changed to any value between `v` and 6 (or 1 and `v`). Each element is thus a resource with a known capacity, and closing a gap `d` with `k` operations is possible exactly when some `k` capacities sum to at least `d` - so the `k` largest capacities are the best possible choice for every `k`.

## Approach

Swap so that `s1 <= s2`. Collect all capacities - `6 - v` for `nums1`, `v - 1` for `nums2` - sort them descending, and subtract them from `d` one at a time. The first index at which `d <= 0` is the answer. If the capacities run out first, the sums cannot be equalized and the answer is -1.

```text
s1 = sum(nums1); s2 = sum(nums2)
if s1 == s2: return 0
if s1 > s2: swap the arrays and their sums
caps = [6 - v for v in nums1] + [v - 1 for v in nums2]
sort caps descending
d = s2 - s1
for k, cap in enumerate(caps, start = 1):
    d -= cap
    if d <= 0: return k
return -1
```

After `k` steps the greedy has used the `k` largest capacities, the maximum total effect achievable with `k` operations. So `d <= 0` at step `k` proves `k` operations suffice, and the first such `k` is minimal because at `k-1` even the maximum effect was still below `d`. If the total capacity is below `d`, no assignment of values in 1..6 can make the sums equal, so -1 is correct.

## Complexity

- **Time:** `O((n1+n2) log(n1+n2))` - dominated by sorting the capacities.
- **Space:** `O(n1+n2)` for the capacity list.

## Edge cases

- Equal sums: 0 operations.
- Impossible, e.g. `nums1` = seven 1s and `nums2 = [6]`: after swapping, the only capacity toward the gap is 0, so -1.
- One operation suffices (`[1]` vs `[2]`): the largest capacity closes the gap immediately.
- All elements already at an extreme (all 6 in `nums1`, all 1 in `nums2`): every capacity is 0, so any nonzero gap returns -1.
- Very different lengths: the capacity sum correctly reflects which side has room to move.
