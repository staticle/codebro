The students should stand in non-decreasing height order; `expected` is that order and `heights` is the current line. We return how many indices differ between the two. With at most 100 students there is no performance pressure, and the naive trap is overthinking it: counting inversions, or trying to simulate adjacent swaps, answers a different question. The expected array is simply the sorted multiset of the given heights, so the whole problem is one sort and one comparison.

## Approach

1. Copy `heights` and sort the copy - this is `expected`.
2. Walk both arrays together and count positions where the values differ.
3. Return the count.

```text
expected = sorted copy of heights
ans = 0
for i in 0 .. n-1:
    if heights[i] != expected[i]:
        ans += 1
return ans
```

The `expected` array is uniquely determined: a non-decreasing arrangement of a multiset is forced to be its sorted order, position by position. The problem defines the answer as the number of indices where the current order differs from that arrangement, and the loop checks exactly those indices, so it returns exactly the requested count.

The reference sorts, which is `O(n log n)`. Since heights are bounded by 100, a counting sort (tally the values, then expand) would give `O(n + 100)` time and the same result - a useful alternative if the bound were the point, but not needed here.

## Complexity

- **Time:** `O(n log n)` - dominated by sorting the copy; the comparison pass is linear.
- **Space:** `O(n)` - the sorted copy (a counting-sort variant would use `O(100)` extra counters).

## Edge cases

- Already sorted, e.g. `[1,2,3,4,5]`: every index matches, answer 0.
- Strictly decreasing, e.g. `[5,1,2,3,4]`: answer `n`.
- Duplicates, e.g. `[1,1,4,2,1,3]`: the expected `[1,1,1,2,3,4]` differs at indices 2, 4 and 5, answer 3.
- All heights equal: sorting changes nothing, answer 0.
- A single student: answer 0.
- Values repeated on both sides of a mismatch can coincidentally match elsewhere - the index-wise comparison handles that correctly, unlike a multiset-difference count.
