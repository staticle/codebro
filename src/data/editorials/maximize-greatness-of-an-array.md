Permute `nums` to maximize the number of positions where `perm[i] > nums[i]`. With `n` up to $10^5$, permutations are out; the trap is to think the answer depends on the original positions, when only the multiset of values matters. Sorting turns it into a matching problem: pair as many elements as possible with a strictly smaller element from the same multiset.

## The key observation

After sorting, the greatness equals the size of a maximum matching between "small" elements and strictly larger "large" elements. The greedy that matches the smallest unmatched small element with the smallest available element that beats it is optimal: if any element beats the smallest small one, the smallest such element is no worse than a larger choice, since it leaves larger values available for elements that are harder to beat.

## Approach

- Sort `nums` ascending.
- `i` indexes the next unmatched small element, and doubles as the number of matches found.
- Scan `x` over the sorted array in order. If `x > nums[i]`, match `x` against `nums[i]` and advance `i`.

```text
sort nums ascending
i = 0
for x in nums:
    if x > nums[i]:
        i = i + 1
return i
```

Why the scan is safe: `i` never exceeds the current position, since it advances at most once per element and starts at 0. So when `x > nums[i]` the two are distinct elements - if `i` were the current index the comparison would be `x > x`, which is false. Each element is used at most once: small elements are consumed by advancing `i`, large ones by the scan itself. The exchange argument above shows no matching can be larger, so the greedy count `i` is the maximum greatness.

## Complexity

- **Time:** `O(n log n)` for the sort plus an `O(n)` scan.
- **Space:** `O(1)` extra beyond the sort.

## Edge cases

- All equal, e.g. `[5, 5, 5]`: nothing is strictly greater, so 0.
- Strictly increasing `[1, 2, 3, 4]`: 3, matching 2>1, 3>2, 4>3 and leaving 1 unmatched.
- Strictly decreasing `[4, 3, 2, 1]`: sorting makes it increasing, so also 3.
- Duplicates `[1, 2, 2, 2]`: only one element can beat the 1, so 1 - the two remaining 2s cannot beat each other.
- `n = 1`: 0 - a single element has nothing larger to pair with.
- `[2, 1]`: 1.
- Values up to $10^9$: only comparisons are used, so there is no overflow concern.
