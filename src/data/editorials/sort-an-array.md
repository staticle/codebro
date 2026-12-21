Given an integer array, sort it ascending without calling any built-in sort, in `O(n log n)` time and with the smallest space you can manage. The constraints (`n <= 5 * 10^4`, values in `[-5 * 10^4, 5 * 10^4]`) rule out quadratic sorts, and the "no built-ins" rule rules out the obvious answer. The naive traps are a merge sort that allocates a full `O(n)` buffer, and a textbook quicksort with a fixed pivot - quadratic on already-sorted input and, with two-way partitioning, quadratic on arrays full of equal values.

## Approach

The reference is a randomized three-way quicksort. Pick the pivot `x` uniformly from the current range `nums[l..r]`, then partition with three pointers: `i = l - 1`, `j = r + 1`, `k = l`, maintaining that `nums[l..i] < x`, `nums[i+1..k-1] == x`, and `nums[j..r] > x` while `k` scans the unclassified middle. If `nums[k] < x`, swap it with `nums[i+1]` and advance both `i` and `k`. If `nums[k] > x`, decrement `j` and swap `nums[k]` with `nums[j]` - without advancing `k`, because the element just pulled in is still unclassified. Otherwise `nums[k] == x`, so advance `k`. When `k == j` the equal block is exactly `nums[i+1..j-1]`, and the two outer ranges are sorted recursively.

```text
quick_sort(l, r):
    if l >= r: return
    x = nums[random(l, r)]
    i, j, k = l - 1, r + 1, l
    while k < j:
        if nums[k] < x: swap(nums[i+1], nums[k]); i += 1; k += 1
        else if nums[k] > x: j -= 1; swap(nums[j], nums[k])
        else: k += 1
    quick_sort(l, i)
    quick_sort(j, r)
```

The invariant guarantees that after the loop everything smaller than `x` is left of the equal block and everything larger is right of it, so the recursion only sorts strictly smaller subarrays; by induction the whole array ends sorted. The random pivot makes any fixed input pattern equally likely to hit a bad pivot sequence, so the expected depth is logarithmic. The three-way split is what makes runs of duplicates cheap: all copies of the pivot are removed in one pass instead of being re-partitioned.

## Complexity

- **Time:** expected `O(n log n)`; worst case `O(n^2)` when the random pivots are repeatedly extreme, with vanishing probability.
- **Space:** expected `O(log n)` recursion stack, with no auxiliary array - the partition is in place.

## Edge cases

- A single element (or an empty range): the base case returns immediately.
- All elements equal: one partition leaves two empty ranges.
- Already sorted or reverse sorted: the random pivot prevents the deterministic worst case.
- Many duplicates: removed in one pass by the three-way partition.
- Negative values: only comparisons are used, so the sign is irrelevant.
