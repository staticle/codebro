After every point update we must compute the maximum sum of a subsequence with no two adjacent elements, and add it to a running total. With $5 \cdot 10^4$ elements and $5 \cdot 10^4$ updates, recomputing the linear DP per query is $2.5 \cdot 10^9$ steps - the trap. A segment tree whose nodes summarize their segment by boundary states answers each update in `O(log n)`.

## The key observation

The classic DP for this problem needs only two values per prefix: the best sum when the last element is taken and when it is not. That is a two-state summary, and two-state summaries compose. For any segment we can store the best sum for each combination of "left boundary free or forced off" and "right boundary free or forced off", then merge two children by combining compatible inner states. A point update then rebuilds only `O(log n)` nodes.

## Approach

- Each node keeps `s[i][j]`: the best sum inside its segment where `i = 0` forces the leftmost element to be unselected (`1` leaves it free), and likewise `j` for the rightmost. A free boundary may still end up unselected - that is what makes merging valid.
- Leaf: `s11 = max(0, v)` (take or skip), `s00 = s01 = s10 = 0`.
- Merge children `L` and `R`; their inner boundaries are adjacent, so at least one of the two must be forced off:
  - `s00 = max(L.s00 + R.s10, L.s01 + R.s00)`
  - `s01 = max(L.s00 + R.s11, L.s01 + R.s01)`
  - `s10 = max(L.s10 + R.s10, L.s11 + R.s00)`
  - `s11 = max(L.s10 + R.s11, L.s11 + R.s01)`
- Apply each query as a point update and add the root's `s11` to the answer modulo $10^9 + 7$.

```text
build tree over 1..n
for i, v in nums: modify(i + 1, v)
ans = 0
for (pos, x) in queries:
    modify(pos + 1, x)
    ans = (ans + root.s11) mod (1e9 + 7)
return ans
```

The invariant is that `s[i][j]` is the maximum sum of a valid selection inside the segment subject to the boundary restrictions, with the empty selection always allowed. For a leaf the four values follow directly. For a merge, any selection in the parent restricts to selections in both children, and since the two inner boundaries are adjacent, at least one is unselected in every valid selection - the two terms of each formula enumerate exactly those two cases. Conversely, every pair of child selections appearing in a term is compatible across the boundary, so no formula overcounts. The root covers the whole array with both boundaries free, so its `s11` is the per-query answer, and queries are applied in order.

## Complexity

- **Time:** `O((n + q) log n)`.
- **Space:** `O(n)` for the tree.

## Edge cases

- All values negative: the empty subsequence gives `0`, thanks to `max(0, v)` at the leaves.
- A single element: the answer is `max(0, v)`.
- Repeated updates to the same position are just repeated point updates.
- Values may be negative, so no fixed negative sentinel is safe; the reference avoids one by storing achievable sums only.
- A per-query answer can reach $5 \cdot 10^9$, so it is accumulated in 64-bit before reduction.
