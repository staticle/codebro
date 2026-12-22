Rearrange `leaves` (only `r` and `y`) into three non-empty consecutive parts - red, yellow, red - replacing as few leaves as possible. The naive trap is trying all split points and recounting mismatches for each: $O(n^2)$ or worse with $n = 10^5$. Since the parts are ordered and contiguous, a three-state scan over the prefix captures every valid arrangement in $O(n)$.

## The key observation

Once the two split points are fixed, the cost is just the number of leaves that disagree with their part's colour. Scanning left to right, each leaf belongs to phase 0, 1 or 2; the phase never decreases, never skips, and must end at 2. That is a shortest path over three states per position: `f[i][j]` = minimum replacements for `leaves[0..i]` with leaf `i` in phase `j`.

## Approach

Phases 0 and 2 want `r`, phase 1 wants `y`. Start with leaf 0 forced into phase 0; each next leaf either stays in its phase or advances by one.

```text
f[0][0] = (leaves[0] == 'y'), f[0][1] = f[0][2] = inf
for i in 1..n-1:
    cost_r = (leaves[i] == 'y')   # cost of a red phase
    cost_y = (leaves[i] == 'r')   # cost of the yellow phase
    f[i][0] = f[i-1][0] + cost_r
    f[i][1] = min(f[i-1][0], f[i-1][1]) + cost_y
    f[i][2] = min(f[i-1][1], f[i-1][2]) + cost_r
return f[n-1][2]
```

Invariant: `f[i][j]` is the minimum replacements making `leaves[0..i]` a valid ordered phase sequence ending in phase `j`. For the step, leaf `i` in phase `j` can follow leaf `i-1` in phase `j` (same part) or `j-1` (part boundary), which is exactly what the minima express; phase 2 is deliberately not reachable from phase 0, so the yellow part cannot be empty. The base case forces the first leaf into phase 0, and the answer `f[n-1][2]` forces the last leaf into the final red part. Any finite path to it must have passed through phase 1, so all three parts are non-empty, as required.

## Complexity

- **Time:** $O(n)$ - three constant-time transitions per leaf.
- **Space:** $O(n)$ for the table, or $O(1)$ keeping only the previous row.

## Edge cases

- `"ryr"`: already valid, answer `0`.
- `n = 3`: exactly one leaf per part, so the answer is the number of mismatches (`"rrr"` -> `1`, `"yyy"` -> `2`).
- All red: the middle leaf (or leaves) must become yellow.
- All yellow: the first and last leaves must become red.
- A long yellow middle already present: transitions simply stay in phase 1.
- `inf` never leaks into the answer: a valid split always exists for `n >= 3`.
