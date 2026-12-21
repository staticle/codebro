A linked list of up to `10^5` nodes has critical points wherever a node is a strict local minimum or maximum - strictly smaller or strictly greater than both neighbors. Return `[minDistance, maxDistance]`, the smallest and largest distances between any two distinct critical points, or `[-1, -1]` when there are fewer than two. The traps are non-strict comparisons, which wrongly flag plateau nodes in a list like `[1, 3, 2, 2, 3, ...]`, and counting the endpoints, which have only one neighbor and can never be critical.

## The key observation

Distances are measured in node positions. The minimum over all pairs is always attained by two consecutive critical points - any non-consecutive pair spans at least one consecutive gap, so it cannot be smaller - and the maximum is simply the last critical position minus the first. So one left-to-right pass tracking the first, previous, and last critical positions is enough; no pair enumeration is needed.

## Approach

- Walk the list with a pointer while `head.next.next` exists, so the candidate `head.next` always has both neighbors.
- Compare `b = head.next.val` with `a = head.val` and `c = head.next.next.val`; it is critical when `b < min(a, c)` or `b > max(a, c)`.
- Keep `i`, the index of `head`; the candidate sits at `i + 1`, but since only differences are used, recording `i` for the critical point is equivalent.
- On the first critical point set `first = last = i`. Afterwards update `minDistance = min(minDistance, i - last)`, set `last = i`, and `maxDistance = max(maxDistance, last - first)`.
- If `first == last` at the end (zero or one critical point), return `[-1, -1]`; otherwise return the pair.

```text
ans = [infinity, 0]
first = last = -1
i = 0
while head.next.next:
    a = head.val; b = head.next.val; c = head.next.next.val
    if b < min(a, c) or b > max(a, c):
        if last == -1:
            first = last = i
        else:
            ans[0] = min(ans[0], i - last)
            last = i
            ans[1] = max(ans[1], last - first)
    head = head.next; i += 1
return first == last ? [-1, -1] : ans
```

The scan visits every interior node exactly once and classifies it with a strict comparison, so it collects exactly the critical positions `p1 < p2 < ... < pm`. The running minimum compares consecutive positions, which is enough because any pair `pi < pj` has distance `sum of gaps >= each gap`, and the running maximum is updated to `pm - p1` at every step. With fewer than two critical points, `first` and `last` are both `-1` or equal, and the early return gives `[-1, -1]`.

## Complexity

- **Time:** `O(n)` - one pass over the list.
- **Space:** `O(1)` beyond the two-element output.

## Edge cases

- A two-node list: the loop never runs, answer `[-1, -1]`.
- No critical points at all: same answer.
- Exactly two critical points: minimum and maximum both equal their distance.
- Equal neighboring values (plateaus) are never critical because the comparisons are strict.
- The first and last nodes cannot be critical, since the loop only examines nodes with two neighbors.
