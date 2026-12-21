There are `m` shops with `n` items each, and shop `i` lists its items in non-increasing value order. On day `d` you may buy the rightmost unbought item of any shop for `values[i][j] * d`, and you must buy everything. Maximize the total. With `m <= 10` and `n <= 10^4` the input is small enough to simulate any order, so the real question is which order is optimal. The tempting greedy - buy the most valuable available item every day - is the trap: it puts large values on small multipliers.

## The key observation

The multipliers `1, 2, ..., mn` are increasing, so by the rearrangement inequality the largest values should meet the largest multipliers. Equivalently, an optimal schedule buys items in non-decreasing value order. That order is feasible: within one shop you must take items right to left, and because each row is non-increasing left to right, right-to-left values are non-decreasing. So the global sorted order never violates a shop's constraint.

## Approach

This is a k-way merge of the `m` rows read backwards, implemented with a min-heap of `(value, shop, index)` seeded with each row's last item. Each day, pop the smallest available item, add `value * day` to the answer, and push the item before it in the same shop if one remains.

```text
pq = min-heap of (values[i][n-1], i, n-1) for each shop i
ans = 0
for d = 1 to m*n:
    (v, i, j) = pq.pop()
    ans += v * d
    if j > 0:
        pq.push((values[i][j-1], i, j-1))
return ans
```

At the start of day `d` the heap holds exactly the rightmost unbought item of every shop, which is the cheapest remaining item there. Suppose an optimal schedule buys item `u` before item `v` with `value[u] > value[v]`, on days `d1 < d2`. Swapping them changes the total by `(v - u) * d1 + (u - v) * d2 = (u - v)(d2 - d1) >= 0`, so the swap never hurts. Repeating removes every inversion, so some optimal schedule buys in non-decreasing order - and that order is unique up to ties, exactly what the heap produces by always popping the minimum. Hence the accumulated sum is maximal.

## Complexity

- **Time:** `O(m n log m)` - each of the `m n` items is pushed and popped once, and the heap holds at most `m` entries.
- **Space:** `O(m)` for the heap, beyond the input.

## Edge cases

- `m = 1`: the heap degenerates to the single row taken right to left.
- `n = 1`: one item per shop; the heap just sorts the `m` values.
- Equal values: the order among them does not change the total.
- The total can exceed the 32-bit range (values up to 10^6, days up to 10^5), so accumulate in a 64-bit integer.
- Rows of different lengths are not possible per the constraints, so the seed loop is uniform.
