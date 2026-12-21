Given at most 100 cuboids, choose a subset, rotate each freely, and stack them so that every cuboid's three dimensions are no larger than those of the one beneath it, maximizing total height. The naive traps are enumerating the six orientations per cuboid and all stacking orders (a factorial blowup), or running a 3D LIS without first normalizing orientation, which lets a cuboid "fit" under another only after a rotation the DP never considers. The reference removes both with two sorts and a quadratic DP.

## The key observation

For a cuboid with dimensions $x \le y \le z$, the best way to use it is with $x \times y$ as the base and $z$ as the height. Any other orientation has a smaller height and a base no easier to fit below or to support above; swapping a larger dimension into the base only tightens both constraints. So each cuboid can be replaced by its sorted dimensions $(x, y, z)$.

After sorting the list lexicographically, if cuboid $j$ can sit under cuboid $i$ then $j$ appears before $i$: componentwise $j \le i$ with $j \ne i$ implies $j$ is lexicographically smaller. Equal-dimension cuboids are interchangeable, so index order is safe. That turns stacking into a longest-path problem over a DAG ordered by index.

## Approach

Sort each cuboid's dimensions ascending, then sort the cuboids lexicographically. Let `f[i]` be the maximum stack height with cuboid `i` at the bottom, using only cuboids that appear before it for the layers above. For every earlier `j`, if `cuboids[j][1] <= cuboids[i][1]` and `cuboids[j][2] <= cuboids[i][2]`, relax `f[i] = max(f[i], f[j])`; the first dimension is already ordered by the sort. Finally `f[i] += cuboids[i][2]` (its own height), and the answer is the maximum `f[i]`.

```text
for c in cuboids: sort c ascending
sort cuboids lexicographically
f = [0] * n
for i in 0..n-1:
    for j in 0..i-1:
        if cuboids[j][1] <= cuboids[i][1] and cuboids[j][2] <= cuboids[i][2]:
            f[i] = max(f[i], f[j])
    f[i] += cuboids[i][2]
return max(f)
```

## Correctness

Invariant: `f[i]` equals the maximum total height of a valid stack whose bottom cuboid is `i`, using only cuboids with index at most `i`. Any such stack either is just `i` or has some cuboid `j` directly above it. That `j` fits on `i` (all its dimensions are at most `i`'s), has index less than `i` by the sorting argument, and the part of the stack above `i` is a valid stack with bottom `j`, of height at most `f[j]` by induction. So `height[i] + max f[j]` upper-bounds `f[i]`, and every transition is realizable by placing the recorded stack for `j` on top of `i`, giving the matching lower bound. The maximum over all bottoms is then the best stack overall.

## Complexity

- **Time:** $O(n^2)$ for the DP, plus $O(n \log n)$ for the sorts of at most 100 cuboids.
- **Space:** $O(n)$ for the DP array.

## Edge cases

- `n = 1`: the DP returns that cuboid's largest dimension.
- No cuboid fits on another: the answer is the tallest single cuboid.
- All cuboids identical: all conditions hold along the order, so the heights add, giving `n` times the height.
- A cuboid that only fits after rotation: dimension sorting makes that orientation the canonical one, so the DP sees it.
- Duplicate dimensions: lexicographic ties are harmless because the cuboids are interchangeable.
- A cuboid with a very wide base but small height can still be placed low in the stack; the DP considers it as an intermediate top, not only as the bottom.
