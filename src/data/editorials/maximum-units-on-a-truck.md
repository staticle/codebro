Boxes of several types, each box occupying one slot and carrying some units; load at most `truckSize` boxes to maximize units. The naive trap is knapsack DP over capacity - `truckSize` reaches `10^6` and counts vary - or taking boxes by count. What matters is that every box costs exactly one slot, so slots should go to the boxes worth the most.

## Approach

1. Sort `boxTypes` by units per box, descending.
2. Walk the types and take as many as fit: `take = min(truckSize, count)`.
3. Add `take * unitsPerBox` and subtract the type's count from the remaining capacity.
4. Stop once capacity is exhausted.

```text
maximumUnits(boxTypes, truckSize):
    sort boxTypes by unitsPerBox descending
    ans = 0
    for (count, units) in boxTypes:
        take = min(truckSize, count)
        ans += take * units
        truckSize -= count
        if truckSize <= 0:
            break
    return ans
```

Exchange argument: consider an optimal load that includes a box of some type while a higher-unit type still has an unused box. Swap one slot from the lower type to the higher: the box count is unchanged and the units only increase. Repeating removes every such inversion, so an optimal load takes boxes in decreasing unit order - exactly the greedy order. Within a type all boxes are identical, so taking `min(capacity, count)` of them is forced once that type is reached, and the capacity update is just the remaining slot count. When the loop ends either capacity is zero or every box was taken, and in both cases no better load exists.

## Complexity

- **Time:** `O(n log n)` - dominated by sorting; the fill loop is linear.
- **Space:** `O(1)` extra beyond the sort (the references sort in place).

## Edge cases

- `truckSize` smaller than the first type's count: only part of that type is loaded.
- `truckSize` exceeds the total number of boxes: everything is loaded.
- Equal units across types: any split gives the same total.
- A single box type.
- The result can reach `10^9`, which fits a 32-bit signed integer, but it is a product of counts and units - widen if constraints change.
