You have `m` balls and a set of baskets at distinct integer coordinates. Place every ball in a basket so that the smallest distance between any two balls is as large as possible, and return that distance.

With $n$ up to $10^5$, enumerating placements is hopeless, and a greedy placement without a search can easily settle for a locally good gap. The important structure is the *decision* version: given a candidate force $f$, can we place all `m` balls with pairwise distances at least $f$? That question is easy to answer greedily, and its answer is monotone in $f$ - if $f$ works, every smaller force works with the same placement. Monotonicity is what turns the optimization into a binary search.

## Approach

1. Sort `position`.
2. `count(f)`: place the first ball at the smallest basket, then scan left to right and place the next ball at the first basket at least `f` beyond the previously placed one. Return how many balls were placed.
3. Binary search the largest $f$ in `[1, position[last]]` with `count(f) >= m`. The lower end is valid because all positions are distinct integers; the upper end is valid because no distance can exceed the spread of the array.

```text
sort(position)
count(f):
    prev = -infinity
    cnt = 0
    for curr in position:
        if curr - prev >= f:
            prev = curr
            cnt += 1
    return cnt

lo = 1
hi = position[last]
while lo < hi:
    mid = (lo + hi + 1) // 2
    if count(mid) >= m:
        lo = mid
    else:
        hi = mid - 1
return lo
```

The reference implementations differ only cosmetically: the C++ and JavaScript versions use the upper-mid binary search above, while the Python version expresses the same search with `bisect_left` over the feasibility predicate.

For a fixed $f$, the greedy count is the maximum number of balls that can be placed. Exchange argument: take any valid placement sorted by coordinate. Its first ball is at or after the smallest basket, and replacing it with the smallest basket only increases the room to the right. Inductively, greedy's $k$-th ball is never to the right of the $k$-th ball in the other placement, so greedy always has at least as much remaining space and places at least as many balls. Hence `count(f) >= m` is exactly feasibility. The binary search then returns the largest feasible $f$, which is the maximum possible minimum distance.

## Complexity

- **Time:** $O(n \log n + n \log P)$, where $P = \max(position) \le 10^9$; sorting once, then about 30 greedy scans of $O(n)$ each.
- **Space:** $O(1)$ extra beyond the input and the sorting implementation.

## Edge cases

- `m = 2`: the answer is `position[last] - position[0]`, the whole spread.
- `m = n`: every basket is used, so the answer is the smallest gap between adjacent sorted positions.
- Duplicate positions cannot occur (the input is distinct), so $f = 1$ is always feasible.
- Coordinates up to $10^9$: distances fit in 32 bits, but expressions like `lo + hi` are safest in a wider type in fixed-width languages.
- A single basket is impossible because $n \ge 2$.
