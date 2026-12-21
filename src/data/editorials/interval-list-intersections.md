Two lists of closed intervals are given, each internally disjoint and sorted by start, with at most 1000 intervals per list. Return every intersection of the two lists. The structure is the constraint that matters: because both lists are ordered and non-overlapping, a single two-pointer walk suffices. The naive trap is testing all pairs, $O(nm)$; a subtler trap is a sweep line that treats intervals as half-open and drops single-point intersections - closed intervals such as `[1, 2]` and `[2, 3]` do intersect, at the point `2`.

## Approach

- Keep pointers `i` and `j` at the current interval of each list.
- The intersection of the current pair is `[max(start1, start2), min(end1, end2)]`; append it when the left end is not greater than the right end.
- Advance the pointer whose current interval ends first: if `end1 < end2` move `i`, otherwise move `j`.

```text
i = j = 0
ans = []
while i < len(firstList) and j < len(secondList):
    l = max(firstList[i][0], secondList[j][0])
    r = min(firstList[i][1], secondList[j][1])
    if l <= r: ans.push([l, r])
    if firstList[i][1] < secondList[j][1]: i += 1
    else: j += 1
return ans
```

For the current pair, `[l, r]` is exactly its intersection and is recorded whenever non-empty. When `end1 < end2`, the interval `firstList[i]` ends before `secondList[j]` does, and every later interval of the second list starts after `secondList[j]`'s end because that list is sorted and disjoint - hence after `end1` - so `firstList[i]` cannot intersect any of them and advancing `i` discards only impossible pairs. The same argument justifies advancing `j` when `end2 <= end1`, including the equal-endpoint case. Each step advances one pointer, so the walk terminates, and every pair that could intersect is examined before either pointer moves past it; the output is therefore exactly the set of intersections.

## Complexity

- **Time:** `O(n + m)` - each iteration advances one pointer by one.
- **Space:** `O(1)` auxiliary besides the output list.

## Edge cases

- One list empty: the loop never runs and the answer is `[]`.
- Touching intervals `[1, 2]` and `[2, 3]`: the intersection is the single point `[2, 2]`.
- Identical intervals: the interval itself is returned.
- One interval inside another: the smaller one is returned.
- Equal right endpoints: the `else` branch advances `j`, and the next iteration then advances `i`, so nothing is skipped.
- No overlap anywhere: the answer is empty.
- Coordinates up to $10^9$ fit a 32-bit signed integer, and no arithmetic is done on them beyond comparisons.
