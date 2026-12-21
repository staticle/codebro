For each interval $i$, find the interval $j$ whose start is the smallest start that is at least $end_i$, and return the original indices ($-1$ if none). Starts are unique. The naive trap is an $O(n^2)$ pairwise scan - fine for small $n$, too slow at $2 \cdot 10^4$ - or sorting the intervals by start and losing the original indices, which is exactly what the answer needs.

## The key observation

"Smallest start $\ge end_i$" is a successor query. With starts unique, sorting the `(start, index)` pairs gives a strictly increasing array, and binary search finds the successor in $O(\log n)$. Carrying the original index through the sort solves the output problem.

## Approach

Build `pairs = sorted((start, i))`, then for each interval `i` binary search for the first pair with start at least `end_i` - in Python, `bisect_left(pairs, (end_i, -inf))`, where the $-\infty$ sentinel guarantees that an interval whose start equals `end_i` is found. If the position is within the array, record its index; otherwise leave -1.

```text
pairs = sorted((start, i) for i, (start, end) in enumerate(intervals))
ans = [-1] * n
for i, (start, end) in enumerate(intervals):
    j = first position with pairs[j].start >= end    # binary search
    if j < n:
        ans[i] = pairs[j].index
return ans
```

The sorted array makes the first position with start $\ge end$ the minimal such start: all earlier starts are smaller, all later ones larger. The sentinel matters because `end_i` may equal some start exactly - that interval is a valid right interval, and the search must land on it. If no start is at least the end, every start is smaller, the position is `n`, and -1 is correct.

## Complexity

- **Time:** $O(n \log n)$ - sort plus $n$ binary searches.
- **Space:** $O(n)$ - the pairs array and the answer.

## Edge cases

- One interval: `[-1]`.
- An interval can be its own right interval: with `start_i == end_i`, the search finds interval $i$ itself.
- Input not sorted by start: indices are carried through the sort.
- Several intervals with the same end: they all get the same successor.
- Negative coordinates: the sentinel is $-\infty$, not `-1`.
- No successor: -1.
