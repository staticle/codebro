For every two candies bought, a third is free, and the free candy must cost no more than the cheaper of the two bought ones. Minimize the total paid. With up to 100 candies, deciding which candies pair up and which go free is a combinatorial assignment problem. The structure that removes the choice is a sort: in any group of three the free one is the cheapest, so the problem is really "which candies should be free".

## The key observation

The paid total is `sum(cost) - sum(free)`, so minimizing the cost means maximizing the value of the free candies. Sort descending, `c[0] >= c[1] >= ...`. For any feasible solution, sort its free candies descending as `f[1] >= f[2] >= ...`. The `j` largest free candies each need two bought partners at least as expensive as themselves, and all those partners are distinct, so there are at least `2j` bought candies `>= f[j]`; together with the `j` free ones that makes `3j` candies `>= f[j]`, hence `f[j] <= c[3j - 1]`. Summing, the free value is at most `c[2] + c[5] + c[8] + ...`, and grouping consecutive triples `(c[3j-3], c[3j-2], c[3j-1])` attains it, since the last of each triple is no more expensive than the other two.

## Approach

The reference sorts and sums. The Python solution sorts descending and returns `sum(cost) - sum(cost[2::3])` - everything minus every third candy. The Java solution sorts ascending and walks `i` from the end by threes, adding `cost[i]` and `cost[i - 1]` and skipping `cost[i - 2]`, which is the same grouping seen from the other end.

```text
sort cost descending
paid = 0
for i in 0 .. n-1:
    if i % 3 != 2:
        paid += cost[i]
return paid
```

The invariant is that after processing the first `3g` candies, the chosen free candies are optimal for that prefix and the remaining candies can be grouped independently. The bound above guarantees that the `j`-th group's free candy cannot be worth more than `c[3j-1]`, and the consecutive grouping realizes exactly that value, so each group is optimal. The leftover one or two candies at the end cannot be free because there is no complete triple for them.

## Complexity

- **Time:** `O(n log n)` for the sort, `O(n)` for the sums.
- **Space:** `O(1)` extra in Java; `O(n)` for the sorted copy in Python.

## Edge cases

- `n <= 2`: nothing is free, return the sum.
- `n = 3`: the cheapest candy is free.
- Duplicates: ties make the grouping arbitrary but the cost identical.
- Leftover one or two candies after grouping are always bought.
- The free candy must be `<= min` of the two bought ones, which consecutive triples in sorted order satisfy by construction.
