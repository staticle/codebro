Given `nums` (at most 100 elements, values in $[-100, 100]$) and a `target`, we need two distinct indices whose values sum to `target`, with the larger value first, maximizing the product of the values. The small constraints invite the $O(n^2)$ double loop, which would pass, but the reference does something sharper: a single left-to-right pass with a hash map.

The trap is assuming "maximum product" means "maximum values": with negatives allowed, a pair like `(-3, 4)` can beat `(-1, 2)` despite mixing signs, so products must be compared as products. Another trap is index order - the returned pair is `[i, j]` with `nums[i] > nums[j]`, not with `i > j`.

## Approach

Store `pos[x]`, the most recent index where value `x` was seen. For each index `i` with value `x`, let `y = target - x`. If `y` is in the map and `x != y`, then `(i, pos[y])` is a valid pair with product `x * y`; if that product beats the best so far, record it, ordering the indices by value: `[i, j]` when `x > y`, else `[j, i]`. Then insert `x` at `i`.

The `x != y` test enforces the strict inequality `nums[i] > nums[j]`: when `x == y` the two elements are equal, so no valid pair exists for that value. Inserting only after the lookup guarantees the two indices are distinct.

```text
pos = empty map
best = -infinity
ans = [-1, -1]
for i, x in nums:
    y = target - x
    if x != y and x * y > best and y in pos:
        best = x * y
        ans = [i, pos[y]] if x > y else [pos[y], i]
    pos[x] = i
return ans
```

Every valid pair `(i, j)` has values `x + y = target` with `x != y`, and when the later of its two indices is processed, the other value is already in `pos` - so the pair's product is examined and `best` ends at the maximum. Conversely every recorded candidate is a genuine valid pair, so the returned answer is optimal. Keeping only the latest index per value is safe because the product and validity depend on values, not on which occurrence is chosen.

## Complexity

- **Time:** $O(n)$ - one pass, constant expected work per element.
- **Space:** $O(n)$ - at most one entry per distinct value.

## Edge cases

- No pair: `[3, 3, 5]` with target 6 returns `[-1, -1]` because equal values are rejected.
- Negative products: initializing `best` to negative infinity lets a first negative product be recorded.
- Zero: a product of 0 is legitimate; the strict `>` keeps the first such pair.
- Ordering: `[-3, -1, 4, 2]` with target 1 has pairs `(-3, 4)` and `(-1, 2)`; the latter product `-2` wins and is returned as `[3, 1]`.
