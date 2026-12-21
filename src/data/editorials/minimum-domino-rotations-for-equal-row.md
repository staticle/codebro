Each domino can be swapped, and we want either every top or every bottom to show the same value, with the fewest swaps. There are only six possible values, so trying all of them would already be cheap; the traps are double counting rotations (a swap that fixes a top also changes a bottom) and forgetting feasibility: some value may simply not appear on every domino.

## The key observation

If a row can be made all `x`, the first domino must show `x` on one of its halves - nothing can change that. So only `x = tops[0]` and `x = bottoms[0]` are worth checking.

## Approach

For a candidate `x`, scan the dominoes once:

1. If neither half of a domino is `x`, `x` is impossible - return infinity.
2. Count `a` = how many tops equal `x`, `b` = how many bottoms equal `x`.
3. To make the top row all `x`, every domino whose top is not `x` must be rotated: `n - a` rotations. Similarly `n - b` for the bottom row.
4. The best for this `x` is `n - max(a, b)`, which equals `min(n - a, n - b)`.

Take the minimum over the two candidates and return `-1` if it is infinite.

```text
f(x):
    a = b = 0
    for each domino (t, u):
        if t != x and u != x: return INF
        a += (t == x)
        b += (u == x)
    return n - max(a, b)

minDominoRotations(tops, bottoms):
    ans = min(f(tops[0]), f(bottoms[0]))
    return -1 if ans == INF else ans
```

Correctness: feasibility is exact - if every domino shows `x` on some half, rotating each domino puts `x` on whichever row we choose. The rotation count is exact too: a top that is not `x` must be paired with a bottom that is (rotation is the only way to change it), so the number of required rotations is `n - a`; the same holds for bottoms, and we pick the cheaper row. The first-domino argument restricts the search to two candidates, so the minimum over them is the global optimum.

## Complexity

- **Time:** `O(n)` - two linear scans, each with constant work per domino.
- **Space:** `O(1)` - a few counters.

## Edge cases

- A row is already uniform: answer `0`.
- Impossible configuration: answer `-1`.
- Both candidates equal: `f` runs twice on the same value, harmless.
- `n = 2`: at most one rotation.
- All dominoes identical: `0`.
