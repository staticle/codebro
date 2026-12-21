Choose three indices whose x values are pairwise different, to maximize the sum of their y values. The triple loop is `O(n^3)` with n up to 10^5 - the trap. What matters is that at most one index per x value can be picked, so all but the best index for each x value are irrelevant.

## The key observation

For each distinct x, keep only the maximum y. Any valid triplet uses three distinct x values with y at most their stored maxima, so the best sum is the sum of the three largest stored maxima. If fewer than three distinct x values exist, no triplet exists.

## Approach

- Pair each index as (x[i], y[i]) and sort the pairs by y descending.
- Walk the sorted list with a set of seen x values; the first time an x appears it carries that x's maximum y, so add it to the sum.
- Stop as soon as the set holds three values and return the sum; return -1 if the list ends earlier.

```text
pairs = [(x[i], y[i]) for i in 0 .. n-1]
sort pairs by y descending
seen = set(); ans = 0
for (a, b) in pairs:
    if a in seen: continue
    seen.add(a); ans += b
    if len(seen) == 3: return ans
return -1
```

Because the pairs are sorted by y, skipping repeats keeps exactly the largest y of each x value, in decreasing order - so the first three kept values are the three largest maxima. Any feasible triplet must use three different x values and can score no more than those maxima, so the greedy sum is optimal; and if fewer than three x values exist, no triplet can satisfy the distinctness conditions, so -1 is correct.

## Complexity

- **Time:** `O(n log n)` for the sort; the scan is `O(n)`.
- **Space:** `O(n)` for the sorted pairs and the set.

## Edge cases

- Fewer than three distinct x values: -1, even when n ≥ 3.
- All x equal: -1.
- Repeated x with a lower y: skipped after its maximum was taken.
- Ties in y: any order works, since only the first occurrence per x is kept.
- n = 3 with three distinct x: the sum of all three.
