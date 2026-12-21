Given an array of small integers, reorder it so values appear in increasing order of how often they occur, and values with equal frequency appear in decreasing numeric order. Multiplicity is preserved: every occurrence is kept. The naive trap is sorting by value first, or by frequency with a stable sort alone - ties would then come out in their original order (or ascending value), not descending.

## Approach

Count occurrences of each value, then sort the original array with a comparator on the pair `(count[x], -x)`: first by frequency ascending, and for equal frequencies by value descending.

```text
cnt = {}
for x in nums: cnt[x] += 1
return sort nums with key (cnt[x], -x)
```

The comparator defines a total order: frequency is an integer, and `-x` breaks every tie deterministically. Sorting `nums` itself (not the distinct values) keeps each value's multiplicity, so the output is a permutation of the input. For example, `[2,3,1,3,2]` has frequencies `2:2`, `3:2`, `1:1`; the frequency-1 value comes first, and the tied pair is emitted as `3,3` before `2,2`. Every pair of values is ordered exactly as the statement requires - lower frequency first, and among equal frequencies the larger value first - so the result is the correctly sorted multiset.

## Complexity

- **Time:** $O(n \log n)$ for the comparison sort, plus $O(n)$ to count.
- **Space:** $O(n)$ for the counter and the sorted output; the value range has only 200 entries, so an index-shifted count array is an $O(n + V)$ alternative.

## Edge cases

- One element: returned unchanged.
- All values equal: one frequency, so they sort by decreasing value - all identical anyway.
- Equal frequencies with mixed signs: descending order puts `5` before `-1`.
- Values of equal frequency that are equal: indistinguishable, order is irrelevant.
- The constraints $|nums[i]| \le 100$ make a counting approach cheap, but the reference uses a comparison sort.
