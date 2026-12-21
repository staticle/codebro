Two 2D arrays of `[id, value]` pairs, each with unique ids in ascending order, are merged: include every id appearing in either array exactly once, and sum its values, treating a missing id as value 0. The result is sorted by id. Both arrays have at most 200 entries, so even a quadratic merge passes, but the reference solution is just as easy.

## Approach

The reference accumulates both arrays into a `Counter` keyed by id, then emits `[id, total]` for the keys in sorted order. Because ids are unique inside each array, the counter entry for an id is exactly the sum of its values in the two arrays - or just its one value when the id appears once.

```text
cnt = Counter()
for [i, v] in nums1 + nums2:
    cnt[i] += v
ans = []
for i in sorted(cnt):
    ans.append([i, cnt[i]])
return ans
```

A two-pointer merge over the two sorted arrays is the alternative that runs in `O(m + n)` without sorting, advancing the smaller id and adding both values on a tie; the counter version trades that for a sort, which is irrelevant at this size.

The counter is a function from id to the total value across both arrays, and an id absent from one array contributes 0, exactly as the statement requires. Sorting the keys yields the required ascending order and each id appears once. No other ids can appear, since every id comes from one of the two inputs.

## Complexity

- **Time:** `O((m+n) log(m+n))` for the sort; building the counter is linear.
- **Space:** `O(m+n)` for the counter and the output.

## Edge cases

- Disjoint ids: every id keeps its own value.
- All ids shared: one entry per id, values summed.
- An id in only one array: included with that array's value.
- Single-pair arrays.
- Values up to 1000 and at most 400 pairs, so sums are small.
- The arrays are guaranteed sorted and duplicate-free internally; the counter does not rely on it.
