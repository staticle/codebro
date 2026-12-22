Given positive integers and a target `k`, return any rearrangement whose prefix sums all avoid `k`, or `[]` if none exists. With $n$ up to $10^5$ and values up to $10^9$ you cannot enumerate permutations, and a random shuffle is not a proof. The naive trap is to sort and hope: sorted order is actually the best starting point, but it can still hit `k` exactly, and the fix is one targeted swap rather than a full reordering.

## The key observation

All values are positive, so any prefix sum strictly increases with its length. Sorting ascending minimizes every prefix sum simultaneously. Walking the sorted array, at most one prefix can equal `k`: everything before it is smaller and everything after it is larger. So only that single position needs repair - make its prefix strictly greater than `k` - and every later prefix is automatically larger too.

## Approach

- Sort `nums` ascending and scan it with a running sum `s`.
- If `s < k`, continue; if `s > k`, break - later prefixes only grow - and return the array.
- If `s == k` at index `i` and `i == n - 1`, the total sum is `k`, so every rearrangement ends on `k`: return `[]`.
- If `s == k` and `nums[0] == nums[-1]`, all elements are equal and no swap can help: return `[]`.
- Otherwise, when `s == k`, swap `nums[i]` with the last (largest) element; if `nums[i]` is already that largest value, first swap it with position `0` (the smallest) so the two swaps together still raise the prefix.
- Return the possibly modified array.

```text
sort nums ascending
s = 0
for i, x in enumerate(nums):
    s += x
    if s < k: continue
    if s > k: break
    if i == n - 1 or nums[0] == nums[-1]: return []
    if nums[i] == nums[-1]: swap(nums[i], nums[0])
    swap(nums[i], nums[-1])
return nums
```

The invariant is that every prefix before index `i` is already strictly below `k`, and `s` is the sorted prefix sum at `i`. When `s == k` and the simple swap applies, position `i` receives a strictly larger value, so that prefix becomes greater than `k`, and all later prefixes only grow. In the doubled-swap case position `i` keeps the maximum but position `0` also becomes the maximum, so every prefix from `i` on gains `max - min` and exceeds `k`, while earlier prefixes gain the same amount but stay below `k`: they were at most `k - max` before, since the elements from `j+1` to `i` sum to at least `max`. The stale running sum then exceeds `k` on the next iteration and the scan stops. If the scan never hits `k`, the sorted array is returned and is valid by definition. When `[]` is returned, either the total is `k` (unavoidable) or all elements are equal (every arrangement is the same array, whose prefix hits `k`).

## Complexity

- **Time:** `O(n log n)` for the sort plus an `O(n)` scan.
- **Space:** `O(1)` extra beyond the in-place sort.

## Edge cases

- Total sum equal to `k`: always `[]`.
- All elements equal and a prefix equals `k`: `[]`.
- `k` below the minimum or above the total: the sorted array is returned untouched.
- Single element: `[x]` with `x == k` gives `[]`, otherwise `[x]`.
- Duplicates: the value-based swap conditions handle repeated maxima.
- The returned arrangement need not be sorted - the judge accepts any valid one.
