On an infinite number line you take exactly `k` steps of `+1` or `-1` from `startPos` to `endPos`, and you want the number of distinct step orders, modulo `10^9 + 7`. The naive trap is memoizing on the absolute position: it works, but it carries redundant states because positions symmetric about the target behave identically. Only the distance to the target matters, so `|startPos - endPos|` is the entire input that matters.

## The key observation

Suppose you are at distance `i` from `endPos` with `j` steps left. A step either moves toward the target, leaving distance `|i - 1|`, or away, leaving distance `i + 1`. The absolute value also handles stepping past the target. So the count satisfies `f(i, j) = f(i+1, j-1) + f(|i-1|, j-1)`, with `f(0, 0) = 1`, `f(i, 0) = 0` for `i > 0`, and `f(i, j) = 0` when `i > j` - the remaining distance cannot be covered by fewer steps.

## Approach

The reference is a memoized depth-first search on `(i, j)` starting from `f(|startPos - endPos|, k)`. Each state has at most two successors, and the `i > j` pruning keeps the reachable states to `i <= j <= k`. The result is reduced modulo `10^9 + 7` at each combination.

```text
memo = {}
f(i, j):
    if i > j:
        return 0
    if j == 0:
        return 1 if i == 0 else 0
    if (i, j) in memo:
        return memo[(i, j)]
    memo[(i, j)] = (f(i + 1, j - 1) + f(abs(i - 1), j - 1)) % (10^9 + 7)
    return memo[(i, j)]

return f(abs(startPos - endPos), k)
```

The invariant is that `f(i, j)` equals the number of `j`-step walks that end at distance `i` from the target. It holds by induction on `j`: every walk of `j` steps makes exactly one first step, either away (distance `i + 1`) or toward (distance `|i - 1|`), and the two successor sets are disjoint, so summing their counts is exact. The base cases cover zero steps: at distance 0 there is exactly one empty walk, and at positive distance none. Because the recurrence depends only on the distance, collapsing positions with the same distance loses no information - each walk from any such position is counted once.

## Complexity

- **Time:** `O(k^2)` - at most `(k+1)^2` distance/step pairs, each computed once in `O(1)`.
- **Space:** `O(k^2)` for the memo table plus `O(k)` recursion depth.

## Edge cases

- `|startPos - endPos| > k`: impossible, pruned immediately by `i > j` and returns 0.
- Parity mismatch (distance and `k` of different parity): also 0, falling out of the recurrence without a special case.
- `startPos == endPos`: distance 0; odd `k` yields 0, even `k` yields the number of balanced walks.
- Stepping past the target is handled by `abs(i - 1)`, so positions beyond `endPos` are not special.
- Answers are reduced at every addition, so no intermediate overflow matters.
