Given a 0-indexed integer array `mountain`, return the indices of all its peaks in any order. An interior element is a peak only when it is strictly greater than both of its neighbors, and the first and last elements are never peaks. The array is tiny (`3 <= mountain.length <= 100`), so a single linear scan is all that is needed; the traps are definitional: including an endpoint, using `>=` instead of `>`, or checking only one neighbor. In `[2,4,4]` the middle 4 ties its right neighbor and is not a peak, and in `[1,2,3]` the only interior element is smaller than its right neighbor.

## Approach

Walk the interior indices `1 .. n-2` and test both strict inequalities. Since the answer may be returned in any order, appending indices in increasing order is fine and keeps the code trivial.

```text
ans = []
for i in 1 .. len(mountain) - 2:
    if mountain[i - 1] < mountain[i] and mountain[i + 1] < mountain[i]:
        ans.push(i)
return ans
```

The loop range alone excludes the endpoints, and the two strict comparisons are exactly the definition of a peak: index `i` is appended if and only if it is greater than its left neighbor and greater than its right neighbor. Nothing else can be a peak, and every peak is interior, so the output is exactly the set of peaks. The tie in `[2,4,4]` fails the right comparison, a monotone array fails one comparison at every index, and an array with a single strict local maximum returns just that index.

## Complexity

- **Time:** `O(n)` - one comparison pair per interior index.
- **Space:** `O(1)` extra, ignoring the returned array.

## Edge cases

- `[2,4,4]`: `[]` - a plateau is not a peak.
- `[1,4,3,8,5]`: `[1,3]`.
- Strictly increasing or decreasing: `[]` - the only local maximum would be an endpoint.
- All elements equal: `[]`.
- Length 3 with a strict middle: `[1]` when `mountain[1]` exceeds both neighbors.
- An interior element equal to one neighbor: not a peak, even if it is greater than the other.
- Multiple separate peaks: every one is reported because the scan never stops early.
