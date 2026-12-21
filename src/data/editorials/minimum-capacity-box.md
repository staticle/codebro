Find the index of the box with the minimum capacity that can still hold an item of size `itemSize`, breaking ties by the smallest index, or return -1. The array holds at most 100 entries with values up to 100, so this is a filtered linear scan; the trap is reaching for a sort, which destroys the index and then demands a tie-break fix on top.

## Approach

Scan once, tracking the best index seen so far. A box is a candidate when `capacity[i] >= itemSize`; among candidates, replace the best only on a *strictly* smaller capacity. The strict comparison is the tie-break: equal capacities leave the earlier index in place, which is exactly the "smallest index" rule. With no candidate ever found, the sentinel `-1` survives and is returned.

```text
minimumIndex(capacity, itemSize):
    ans = -1
    for i, x in enumerate(capacity):
        if x >= itemSize and (ans == -1 or x < capacity[ans]):
            ans = i
    return ans
```

The invariant is that after processing a prefix, `ans` is either -1 or the smallest index in that prefix whose capacity is both at least `itemSize` and minimal among all such prefixes' candidates. The first candidate is accepted unconditionally via the `ans == -1` guard; every later candidate must beat the current best strictly to displace it, so no equal-capacity box can overwrite a smaller index. Since every element is examined exactly once, the final `ans` satisfies the same property over the whole array, which is the definition of the required answer.

## Complexity

- **Time:** `O(n)` - one pass, `O(1)` work per element.
- **Space:** `O(1)`.

## Edge cases

- `[1, 5, 3, 7]`, `itemSize = 3`: candidates are indices 1, 2, 3 with capacities 5, 3, 7; index 2 wins with capacity 3.
- `[3, 5, 4, 3]`, `itemSize = 2`: indices 0 and 3 tie at capacity 3; strict `<` keeps index 0.
- `[4]`, `itemSize = 5`: no candidate, return -1.
- A box whose capacity exactly equals `itemSize` is a candidate - the test is `>=`.
- All boxes tie: the answer is index 0.
- Single-element arrays reduce to the two cases above.