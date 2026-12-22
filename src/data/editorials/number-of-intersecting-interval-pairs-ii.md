We are given `n` closed intervals `[start_i, end_i]` and must count index pairs whose intervals share at least one point. Closed means touching at a single endpoint still counts, and that detail decides every boundary comparison below. With `n` up to `10^5`, the `O(n^2)` double loop is hopeless, and a sweep with an active set works but needs a data structure and careful handling of equal endpoints. A simpler route counts the complement: after sorting, disjoint pairs are easy to recognize.

## The key observation

Two closed intervals are disjoint exactly when one ends strictly before the other starts: `end_a < start_b` or `end_b < start_a`. If `end_a == start_b` they meet at a point and do intersect. So the `n(n-1)/2` total pairs split into intersecting and disjoint, and every disjoint pair has a unique orientation - the interval with the smaller start is the one that ends before the other begins.

## Approach

Sort all starts and all ends separately. Sweep the starts in ascending order with a pointer `i` into the sorted ends, advancing it while `ends[i] < s` before handling start `s`. At that moment `i` is the number of intervals ending strictly before `s`, and each of them forms a disjoint pair with the interval that owns `s`. Subtract `i` from the total for every start; what remains is the number of intersecting pairs.

```text
starts = sorted(s for [s, e] in intervals)
ends   = sorted(e for [s, e] in intervals)
ans = n * (n - 1) / 2
i = 0
for s in starts:
    while i < n and ends[i] < s:
        i += 1
    ans -= i
return ans
```

Each subtraction is a real disjoint pair, since the end is below the other start. Conversely, for a disjoint pair `A, B` with `end_A < start_B`, the pair is subtracted when the sweep reaches `start_B`; it is not subtracted again when `start_A` is processed, because `end_B >= start_B > start_A`. Every disjoint pair is therefore subtracted exactly once, so the final value is exactly the count of intersecting pairs.

## Complexity

- **Time:** `O(n log n)` - two sorts plus a linear two-pointer sweep.
- **Space:** `O(n)` for the two sorted arrays.

## Edge cases

- Intervals touching at an endpoint (`[1,2]`, `[2,3]`) intersect; the strict `<` keeps them out of the disjoint count.
- Identical intervals always intersect and are never subtracted.
- Nested intervals such as `[1,10]` and `[3,4]` intersect.
- Duplicate starts cannot be disjoint from each other, since every end is at least its start.
- All pairs disjoint gives 0; all intervals sharing a point gives `n(n-1)/2`.
- `n = 2` reduces to the single pair.
- Coordinates up to `10^9` are only compared and sorted, never added.
- The answer can reach about `5 * 10^9`, so typed languages need a 64-bit accumulator.
