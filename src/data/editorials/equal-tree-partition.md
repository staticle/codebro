Remove exactly one edge of a binary tree and ask whether the two resulting trees have equal sums. The number of nodes is up to `10^4` and values may be negative, so both the traversal cost and the integer total matter. The naive traps are testing edges one at a time and recomputing subtree sums, which is `O(n^2)` on a chain, checking only edges directly under the root, and forgetting the "exactly one edge" requirement - the total sum of the whole tree is not a valid component sum, because cutting above the root is not allowed.

## Approach

- One post-order pass computes each subtree sum and appends it to a list.
- `s`, the last appended value, is the total (the root finishes last).
- If `s` is odd, return false.
- Remove the root's own sum from the list - it corresponds to no edge.
- Return whether `s / 2` appears among the remaining sums.

```text
seen = []
sum(u):
    if u == null: return 0
    s = sum(u.left) + sum(u.right) + u.val
    seen.push(s)
    return s

total = sum(root)
if total % 2 != 0: return false
seen.pop()                  // the root's sum, not a component of any cut
return seen.contains(total / 2)
```

Cutting the edge above a non-root node `u` leaves the subtree at `u` with sum `c = sum(u)` and the rest of the tree with `s - c`; the parts are equal exactly when `c = s/2`. Post-order visits every non-root node exactly once, so `seen` after dropping the root entry contains exactly the sums attainable by one cut, and the membership test is precisely "some cut balances". If `s` is odd no integer `c` satisfies `2c = s`, so the early exit is safe. `s` may be negative or zero; the parity check only compares against zero (a negative odd remainder is still non-zero), and the division is exact once parity passed.

## Complexity

- **Time:** `O(n)` - each node is visited once.
- **Space:** `O(n)` for the list of subtree sums plus `O(h)` for the recursion.

## Edge cases

- Single node: no edge exists, so false - the list is empty after removing the root sum.
- Odd total: impossible, false.
- Negative values: total `-6` with a child subtree `-3` gives true.
- Zero total: the root sum `0` is removed first, so a zero-sum child (e.g. `[1, -1]`) is still found.
- Duplicate subtree sums: harmless, membership only.
- A chain of `10^4` nodes: still linear, though recursion depth is the practical concern.

