Each item has a price and a weight, and an item may be split into any fractions - both weight and price scale with the fraction. Fill a bag of exactly `capacity` with the maximum total price, or return `-1` if even all items together weigh less than the capacity. Because items are divisible this is fractional knapsack: a 0/1 DP over `capacity` (up to $10^9$) is infeasible, as is trying every split. The remaining traps are choosing items by absolute price instead of price per unit weight, and comparing ratios in floating point where cross multiplication is exact.

## The key observation

Every unit of weight taken from an item yields `price / weight` units of price, no matter how the item is divided. To maximize the total price for a fixed capacity, spend the capacity on the highest-yield items first.

## Approach

- Sort items by decreasing `price / weight`. The C++ comparator does this exactly with `a[1] * b[0] < a[0] * b[1]` (cross multiplication); the Python version sorts by the inverse ratio `weight / price` ascending.
- Walk the sorted items, take as much weight as the remaining capacity allows, add the proportional price, and shrink the capacity.
- If capacity remains after every item, the bag cannot be filled: return `-1`.

```text
ans = 0
sort items by price/weight descending
for (p, w) in items:
    v = min(w, capacity)
    ans += v / w * p
    capacity -= v
return -1 if capacity > 0 else ans
```

Exchange argument: suppose an optimal filling uses some weight of item $B$ while item $A$ with a higher yield is not fully used. Moving a small amount of weight from $B$ to $A$ keeps the total weight unchanged and does not decrease the price, so an optimal filling exists that consumes items in sorted order. The greedy takes the maximum possible amount of each item in that order, so it realizes such an optimal filling. The `-1` case is exactly when the total available weight is below `capacity` - otherwise the loop fills the bag completely.

## Complexity

- **Time:** $O(n \log n)$ for the sort, then $O(n)$ for the sweep.
- **Space:** $O(1)$ extra beyond the input (the C++ sort is in place; Python's `sorted` returns an $O(n)$ list of rows).

## Edge cases

- Capacity exceeds total weight: `-1`.
- Capacity equals total weight: everything is taken, the answer is the sum of all prices.
- One item, `capacity = 50`, `weight = 30`: impossible, `-1`.
- Capacity exactly matches one item's weight: its fraction is 1.
- Weights and prices are positive, so there is no division by zero and no zero-yield item.
- Equal densities: any order gives the same total price.
- Fractional answers are returned as floats and accepted within $10^{-5}$.
