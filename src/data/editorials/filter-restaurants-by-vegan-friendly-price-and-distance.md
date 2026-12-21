Each restaurant is a five-field row `[id, rating, veganFriendly, price, distance]`. Keep the rows that satisfy the vegan filter (only when it is requested), the price cap and the distance cap, then return their ids ordered by rating descending, breaking ties by id descending. The naive trap is filtering correctly but sorting with a comparator that forgets the id tie-break - or treating `veganFriendly = 0` as "only non-vegan restaurants", when it actually means "no vegan restriction at all".

## Approach

The reference sorts all restaurants once with the key `(rating descending, id descending)`, then scans the sorted rows and appends the id of every row that passes the filters. Two details make the predicate compact:

- The vegan test is written `vegan >= veganFriendly`. Since both fields are 0 or 1, this means: if `veganFriendly = 1`, only vegan rows pass; if `veganFriendly = 0`, both kinds pass.
- Price and distance are inclusive upper bounds, tested with `<=`.

```text
sort restaurants by (rating desc, id desc)
ans = []
for (id, rating, vegan, price, dist) in restaurants:
    if vegan >= veganFriendly and price <= maxPrice and dist <= maxDistance:
        ans.append(id)
return ans
```

The predicate is exactly the conjunction of the three requested filters: for the vegan field, `vegan >= veganFriendly` is equivalent to "veganFriendly implies vegan" when both are 0/1. The sort key is a total order that matches the required output order - rating from highest to lowest, id from highest to lowest on equal ratings - and filtering a sorted sequence preserves that order. Hence `ans` contains exactly the qualifying ids in exactly the required order.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; the filter scan is `O(n)`.
- **Space:** `O(n)` for the output (the reference sorts the input in place, so only the sort's `O(log n)` stack is extra).

## Edge cases

- No restaurant qualifies: returns `[]`.
- `veganFriendly = 0`: non-vegan restaurants are eligible too, not excluded.
- Equal ratings: the larger id comes first.
- Price or distance exactly equal to the maximum: included, since the bounds are inclusive.
- All restaurants qualify: the output is the rating/id order of every id.
