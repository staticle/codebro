Maintain the median of every window of size `k` as it slides. With `n` up to `10^5`, re-sorting each window is `O(n k log k)` - the naive trap, and too slow for large `k` - while removing an arbitrary element from a heap is not directly supported either. The standard tool is two heaps with lazy deletion.

## Approach

Keep the lower half in a max-heap (`small`, implemented as a min-heap of negated values) and the upper half in a min-heap (`large`), plus `delayed`, counts of values that left the window but are still sitting in a heap.

- `add_num(x)`: push into `small` if it is the top's natural home (or `small` is empty), else into `large`; increment the matching size; rebalance.
- `remove_num(x)`: increment `delayed[x]`; decrement the size of the half that contains `x`; if `x` is that heap's top, prune it; rebalance.
- `prune(heap)`: while the top has a pending deletion, pop it and decrement `delayed` (erasing the entry at zero).
- `rebalance()`: keep `small_size == large_size` for even `k`, or `small_size == large_size + 1` for odd `k`, moving tops between heaps and pruning the source after each move.
- `find_median()`: the negated top of `small` for odd `k`; the average of both tops for even `k`.

Seed with the first `k` elements, record, then slide: add `nums[i]`, remove `nums[i-k]`, record.

```text
for x in nums[:k]: add_num(x)
ans = [find_median()]
for i in k..len(nums)-1:
    add_num(nums[i])
    remove_num(nums[i-k])
    ans.append(find_median())
```

The invariant is the classic median partition: after pruning, every value in `small` is at most every value in `large`, and the sizes follow the fixed pattern. Then the median is the top of `small` (odd `k`) or the mean of the tops (even `k`), and every add, remove and rebalance restores the invariant. Lazy deletion is safe because a value is popped only when `delayed` says it already left the window, and `delayed` is decremented exactly when a copy is popped, so stale copies never outnumber real removals and live values are never dropped.

## Complexity

- **Time:** `O(n log k)` - each element enters and leaves the heaps once, and every heap operation is `O(log k)`.
- **Space:** `O(k)` - the heaps and delayed counts hold at most the window's elements.

## Edge cases

- `k = 1`: every window is a single element.
- `k = n`: a single median.
- Even `k`: the median is a half-integer average, returned as a float.
- Duplicates: `delayed` counts multiplicity, and entries are matched by value.
- Negative values and integer extremes: the max-heap is obtained by negation, and averaging two 32-bit values can overflow fixed-width arithmetic.
- Large `n` with small `k`: the sliding loop dominates but stays logarithmic per step.
