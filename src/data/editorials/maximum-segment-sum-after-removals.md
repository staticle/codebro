An array of positive integers is dismantled by removals at distinct indices. After each removal, report the maximum sum of a contiguous segment of the remaining elements. With `n` up to `10^5`, recomputing segments after every query is `O(n^2)` and too slow, and even maintaining an ordered set forward is awkward: a removal can split the segment that currently holds the maximum, and the next maximum is not known without more bookkeeping. The trick is to run time backwards.

## The key observation

Removing elements forward is exactly adding them backward. Start from the empty array and re-insert `removeQueries[n-1], ..., removeQueries[1]`. Additions are monotone: segments only merge and grow, so their sums only increase, and the running maximum never decreases. A disjoint-set union over active indices can maintain each segment's sum.

## Approach

- `parent[i] = i` and `seg[i] = 0`; `seg[root]` is the sum of the segment rooted at `root`, and 0 means inactive because every value is positive.
- Iterate `j` from `n-1` down to 1 and let `i = removeQueries[j]`:
  - activate `i` with `seg[i] = nums[i]`,
  - if `i > 0` and `seg[find(i-1)] > 0`, merge `i` with `i-1`,
  - if `i < n-1` and `seg[find(i+1)] > 0`, merge `i` with `i+1`,
  - update `mx = max(mx, seg[find(i)])` and set `ans[j-1] = mx`.
- `ans[n-1]` remains 0: after the final removal nothing is left.
- Return `ans`.

```text
parent = [0 .. n-1]
seg = [0] * n
ans = [0] * n
mx = 0

find(x): root of x with path compression

for j = n-1 down to 1:
    i = removeQueries[j]
    seg[i] = nums[i]
    if i > 0 and seg[find(i-1)] > 0: merge(i, i-1)
    if i < n-1 and seg[find(i+1)] > 0: merge(i, i+1)
    mx = max(mx, seg[find(i)])
    ans[j-1] = mx
return ans
```

`merge(a, b)` unions the roots and adds the losing root's sum into the surviving one. After processing `j`, the active indices are exactly `removeQueries[j..n-1]` - the elements still present after `j` removals - the DSU components are its maximal contiguous runs with their sums, and `mx` is the maximum component sum. This holds by induction: activating a fresh singleton and unioning with active left and right neighbors joins precisely the adjacent runs, leaving all other components untouched. Since every value is positive, `seg[root] == 0` iff the root is inactive, which makes the neighbor check safe.

## Complexity

- **Time:** `O(n * alpha(n))` - near-linear via path compression.
- **Space:** `O(n)` for the DSU arrays and the answers.

## Edge cases

- The last answer is always 0 (everything removed).
- `n = 1`: the loop does not run and the answer is `[0]`.
- Removing an element between two active runs merges all three.
- Removing an isolated element creates a segment with no neighbors.
- Positivity is required for the 0-means-inactive test.
- Sums reach `10^5 * 10^9 = 10^14`, so use 64-bit integers.
