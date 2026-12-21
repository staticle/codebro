From index `0`, jump rightward to `j` either when `nums[i] <= nums[j]` and every index between is smaller than `nums[i]`, or when `nums[i] > nums[j]` and every index between is at least `nums[i]`. Landing on `j` costs `costs[j]`; find the minimum total cost to reach `n - 1`. With `n` up to `10^5`, testing every pair is `O(n^2)` - the naive trap - and a plain DP over "all previous indices" inherits that quadratic blowup because the jump condition depends on the whole segment between the endpoints.

## The key observation

From `i`, there is at most one legal target of each type. For an upward jump, let `p` be the first index right of `i` with `nums[p] >= nums[i]`. Any valid upward target `j` must have all values between below `nums[i]`, which forces `p >= j`; but if `p < j`, then `nums[p] >= nums[i]` sits between `i` and `j`, contradicting the condition. So `j = p` is the only possibility. Symmetrically, the only possible downward target is the first index with a value strictly below `nums[i]`.

Both are classic monotonic-stack queries: scanning right to left, a stack that pops values `< nums[i]` exposes the next greater-or-equal, and a stack that pops values `>= nums[i]` exposes the next smaller.

## Approach

- Scan `i` from `n - 1` down to `0` with a stack that pops while the top value is `< nums[i]`; if the stack is non-empty, add edge `i -> stack top` to `g[i]`. Push `i`.
- Repeat with a second stack that pops while the top value is `>= nums[i]`; add that edge too.
- Each `g[i]` holds at most two edges. Then run the DP in increasing index order: `f[0] = 0`, and for each edge `i -> j`, relax `f[j] = min(f[j], f[i] + costs[j])`.
- Return `f[n - 1]`.

```text
g = [[] for _ in range(n)]
stk = []
for i = n-1 downto 0:
    while stk and nums[stk.top] < nums[i]: stk.pop()
    if stk: g[i].append(stk.top)
    stk.push(i)
stk = []
for i = n-1 downto 0:
    while stk and nums[stk.top] >= nums[i]: stk.pop()
    if stk: g[i].append(stk.top)
    stk.push(i)

f = [inf] * n
f[0] = 0
for i = 0 to n-1:
    for j in g[i]:
        f[j] = min(f[j], f[i] + costs[j])
return f[n-1]
```

The stacks maintain a non-increasing chain of values from bottom to top: everything popped was hidden behind a closer element at least as large, so the surviving top is exactly the nearest index satisfying the predicate. By the observation, the resulting graph contains every legal jump and nothing else. It is a DAG with all edges pointing right, so processing indices in increasing order finalizes `f[i]` before any of its outgoing edges are relaxed; by induction on `i`, `f[i]` equals the minimum cost of any path from `0` to `i`.

## Complexity

- **Time:** `O(n)` - each index is pushed and popped at most once per stack, and there are at most `2n` edges.
- **Space:** `O(n)` for the stacks, the adjacency lists and `f`.

## Edge cases

- `n = 1`: the answer is `0`, the starting index is the target.
- Equal neighbors: `>=` versus `<` in the pop conditions decides which stack owns them, and same-valued jumps are allowed upward.
- Strictly increasing: only upward edges exist and the path walks along them.
- Strictly decreasing: only downward edges exist.
- Zero costs: many paths tie; the DP still returns the minimum.
- Path costs can reach `10^{10}`, so the Java and C++ references use 64-bit values.
