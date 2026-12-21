We need the number of ordered triples of distinct points `(i, j, k)` where `j` and `k` are at the same distance from `i`. With `n <= 500`, the naive trap is checking every triple, `O(n^3)` - about 125 million checks at the limit. The better view: fix the anchor `i`; then we only need, for each distance, how many other points lie at that distance. If `c` points share a distance from `i`, they form `c * (c - 1)` ordered boomerangs, since either point can be `j` and the other `k`. Distances must be compared as squared Euclidean distances, which are exact integers - comparing actual distances would drag in square roots and floating-point error.

## Approach

For each point `p1`, build a frequency map `cnt` of distances from `p1` to every point `p2` (including `p1` itself, harmlessly). Sweep the points in order and, for each one:

- The number of earlier points already at this distance is `cnt[d]`; each of them pairs with the current point to form a boomerang, so add `cnt[d]` to a running total.
- Increment `cnt[d]`.

After all anchors, the running total counts each boomerang once in one wing order, so return it doubled. Equivalently, for a bucket of size `c`, the sweep accumulates `0 + 1 + ... + (c - 1) = c(c-1)/2`, and doubling gives `c(c-1)`.

```text
answer = 0
for p1 in points:
    cnt = empty map
    for p2 in points:
        d = (p1.x - p2.x)^2 + (p1.y - p2.y)^2
        answer += cnt[d]
        cnt[d] += 1
return answer * 2
```

Why it is correct: a boomerang is fully determined by its anchor `i` and an ordered pair of distinct wings at equal distance. For each anchor, a distance bucket of size `c` contains exactly `c(c-1)/2` unordered wing pairs, and each yields two ordered boomerangs `(i,j,k)` and `(i,k,j)`. The sweep adds one for each unordered pair exactly when its later member is visited, and the final doubling restores both orders. Buckets cannot mix distances because squared distance is injective on actual distance for non-negative values. Points are distinct, so only the anchor itself has distance zero, a bucket of size one that contributes nothing.

## Complexity

- **Time:** `O(n^2)` - for each of `n` anchors we scan `n` points with constant-time map operations.
- **Space:** `O(n)` - the distance map for one anchor (the answer itself is a single integer).

## Edge cases

- `n = 1` or `n = 2`: no bucket ever reaches size two, returns `0`.
- Collinear equally spaced points (`[[0,0],[1,0],[2,0]]`): the middle point sees two wings at distance `1`, giving `2` boomerangs.
- Diagonal points (`[[1,1],[2,2],[3,3]]`): same count, `2`, since squared distances are `2` and `8`.
- Many points on a circle around an anchor: the bucket size `c` contributes `c(c-1)`, which grows quadratically - correct, since order matters.
- Coordinate range `[-10^4, 10^4]`: the maximum squared distance is `8 * 10^8`, which still fits a 32-bit signed integer, but 64-bit arithmetic is safer in languages with narrower `int` math.
