Split `n` into two positive parts `a` and `b` with `a + b = x`, paying `a * b` each time, recursively, until only ones remain - and find the minimum total cost. With `n` up to 500, a DP over split trees would pass, but the reference solution is a one-line formula: `n * (n - 1) / 2`. The trap is hunting for a greedy split policy when the cost is actually invariant across every possible strategy.

## The key observation

Think of `n` as `n` unit intervals laid side by side. Every split of a piece into `a` and `b` cuts exactly the boundaries between the left `a` units and the right `b` units - that is `a * b` boundaries - and charges one per cut. The whole process ends when every unit is alone, meaning every one of the `C(n, 2)` internal boundaries between adjacent units has been cut exactly once. So the total cost is always `n * (n - 1) / 2`, no matter how splits are ordered or chosen.

## Approach

Return the closed form directly.

```text
minCost(n):
    return n * (n - 1) / 2
```

The invariant is a counting argument over pairs: the set of unordered pairs of units `(i, j)` with `i < j` has size `C(n, 2)`, and each pair is "separated" by exactly one operation - the unique split in the recursion tree whose two sides first place `i` and `j` on opposite sides. Every pair is separated eventually, since the process terminates only when all pieces are singletons, and no pair is separated twice, since a split acts on disjoint piece boundaries. Summing `a * b` over every split therefore sums `1` over every pair, giving `C(n, 2)`. Equivalently by induction: splitting `x` into `a` and `b` costs `a * b` plus the subtotals `C(a, 2) + C(b, 2)`, and `a * b + C(a, 2) + C(b, 2) = C(x, 2)` for all `a + b = x`.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: zero splits needed, formula gives `0`.
- `n = 3`: any first split is `1 + 2`, costing 2, then the 2 splits into `1 + 1` for 1 - total 3, matching `C(3, 2)`.
- `n = 4`: `2 + 2` costs 4 plus two 1's, total 6; `1 + 3` costs 3 plus 3, also 6 - the invariance in action.
- The formula is exact integer arithmetic; no modular reduction is involved anywhere.
- Values stay small: `n <= 500`, so `n * (n - 1) / 2` fits easily in any integer type.