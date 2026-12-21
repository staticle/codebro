Count non-empty node subsets whose induced subgraph is connected and whose node values (each `0` or `1`) sum to an even number. The key constraint is $n \le 13$: there are at most $2^{13} - 1 = 8191$ non-empty subsets, so brute force over all subsets is the intended solution, and any cleverer counting scheme is unnecessary complexity.

## The key observation

A subset is representable as a bitmask. The value sum is just the popcount of the subset restricted to value-`1` nodes, and its parity is all that matters. Connectivity is a property of the induced subgraph alone: since only edges with both endpoints in the subset survive, a DFS started inside the subset and allowed to walk only through subset members reaches the whole subset exactly when it is connected. The reference solution encodes "visiting" as clearing bits: start with a visited mask of everything outside the subset, mark reached nodes, and compare against all-ones.

## Approach

- Build the adjacency list from `edges`.
- For every nonzero mask `sub` in `1..2^n - 1`:
  - Sum the values of the set bits; skip if the sum is odd.
  - Run a DFS from the highest-indexed member of `sub`, marking nodes in a visited mask initialized to the complement of `sub` (non-members start "visited" and are never entered).
  - The DFS steps only to neighbors whose bit is still unmarked, i.e. members of `sub`.
  - If the visited mask equals all-ones, every member was reached: count the subset.

```text
g = adjacency list from edges
full = (1 << n) - 1
ans = 0
for sub in 1..full:
    if sum(nums[i] for i in sub) is odd: continue
    vis = full ^ sub
    dfs(highest member of sub)   # mark u, recurse to member neighbors
    if vis == full: ans += 1
return ans
```

The invariant is that after the DFS, `vis` contains all non-members plus exactly the members reachable from the start node through member-only edges. The start node is a member of `sub`, so `vis == full` holds exactly when every member is reachable, which is connectivity of the induced subgraph. The parity check runs first and only filters by the value sum, so the two conditions are independent and every non-empty subset is judged exactly once.

## Complexity

- **Time:** $O(2^n \cdot (n + E))$ - a DFS per even-sum subset; with $n \le 13$ this is tiny.
- **Space:** $O(n + E)$ for the adjacency list.

## Edge cases

- `n = 1`, no edges: the only subset is `{0}`; the answer is `0` when `nums[0] = 1`, `1` when it is `0`.
- No edges at all: only singletons are connected, so the answer is the count of value-`0` nodes.
- All values `1`: only even-sized subsets can have an even sum.
- Disconnected induced subsets: skipped because the DFS cannot reach every member.
- Empty subset: excluded by starting the loop at `1`.