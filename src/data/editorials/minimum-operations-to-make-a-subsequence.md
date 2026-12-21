We may insert arbitrary values anywhere in `arr`, and we want the fewest insertions that make `target` a subsequence of `arr`. The naive route is the LCS dynamic program between `target` and `arr`, which is $O(mn)$ - up to $10^{10}$ cells. The decisive constraint is that `target` consists of distinct integers: each value of `target` has exactly one position, so matching turns into a longest increasing subsequence problem.

## The key observation

An element of `arr` that does not appear in `target` can never help, so drop it. Each remaining element matches exactly one target position. A set of target elements that already appears in order in `arr` corresponds to a strictly increasing sequence of those positions, and vice versa - so the length `L` of the longest common subsequence equals the LIS of the mapped positions. The answer is $m - L$: after `t` insertions the longest embeddable target subsequence can grow by at most `t` (each insertion contributes one element), so $t \ge m - L$; and inserting the missing elements in target order achieves $m - L$.

## Approach

- Map each value of `target` to its 1-based index.
- Scan `arr` and collect the mapped index of every element present in `target`, preserving order.
- Compute the strict LIS of that sequence with a Fenwick tree over prefix maxima: for position `p`, the best length ending at `p` is `1 + max(best[q] for q < p)`; update the tree at `p` and track the global maximum.

Strictness matters: duplicate values in `arr` map to the same index, and a target position may be matched only once.

```text
pos = {target[i]: i + 1}
tree = Fenwick tree of size m, prefix maximum, initially 0
best = 0
for x in arr:
    if x not in pos: continue
    p = pos[x]
    v = tree.query(p - 1) + 1
    best = max(best, v)
    tree.update(p, v)
return m - best
```

`query(p - 1)` returns the best LIS length ending strictly below `p`, so `v` is the best length ending at `p`; updating with a maximum keeps each tree slot equal to the best value in its range. The final `best` is the LIS length, hence the LCS length. The two bounds in the key observation pin the answer at $m - L$, so subtracting from $m$ is exact.

## Complexity

- **Time:** $O((m + n) \log m)$ - one query and one update per relevant `arr` element.
- **Space:** $O(m)$ for the position map and the Fenwick tree.

## Edge cases

- No value of `target` occurs in `arr`: $L = 0$ and the answer is $m$.
- `target` is already a subsequence: answer 0.
- Repeated values in `arr`: only one copy can extend the LIS because positions must strictly increase.
- $m = 1$: answer 0 if the value is present, otherwise 1.
- `arr` shorter than `target`: the LIS is bounded by `len(arr)`, so the answer is $m - L$.
