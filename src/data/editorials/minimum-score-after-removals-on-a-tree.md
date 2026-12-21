Remove two distinct edges from a tree, leaving three components; the score is the largest component XOR minus the smallest, and we want the minimum score. With `n` up to 1000 there are `O(n^2)` edge pairs, but recomputing the three XORs from scratch for each pair costs `O(n)`, giving `O(n^3)` - too slow. The reference solution keeps the pair enumeration but makes each pair `O(1)` after a traversal: total XOR `s` is fixed, and for a cut edge the XOR of one side determines the other side as `s ^ side`.

## Approach

- Build the adjacency list and compute `s`, the XOR of all node values.
- For every node `i` and neighbor `j` (so each edge is considered in both directions), treat `(i, j)` as the first removed edge and compute `s1 = dfs(i, j)`, the XOR of the component containing `i`.
- Then run `dfs2(i, j)` over that same component. Each recursive call returns the XOR `s2` of a subtree; cutting the edge above it as the second edge yields the three components with XORs `s2`, `s1 ^ s2` and `s ^ s1`. Update the answer with the max minus the min of these three.

```text
s = xor of all nums
ans = INF
for i in 0..n-1:
    for j in g[i]:
        s1 = dfs(i, j)        # XOR of i's component after cutting i-j
        dfs2(i, j)            # explores that component, updates ans

dfs2(i, fa) -> res:
    res = nums[i]
    for j in g[i] where j != fa:
        s2 = dfs2(j, i)
        res ^= s2
        mx = max(s ^ s1, s1 ^ s2, s2)
        mn = min(s ^ s1, s1 ^ s2, s2)
        ans = min(ans, mx - mn)
    return res
```

Every unordered pair of removed edges is examined. Given two edges, orient the first as `(i, j)` so that the second lies on `i`'s side of it; the outer loop reaches that orientation, and `dfs2` traverses every edge of `i`'s component, so when it crosses the second edge the returned `s2` is exactly that subtree's XOR. The three component XORs are then the subtree, the rest of `s1`, and the far side `s ^ s1` - their XOR is `s`, as it must be, and their max-minus-min is precisely the score of that pair. Since the loop considers all pairs and keeps the minimum, the result is optimal.

## Complexity

- **Time:** `O(n^2)` - `2(n - 1)` directed edges, each followed by two traversals of at most the whole tree.
- **Space:** `O(n)` - adjacency list and recursion stack.

## Edge cases

- The two removed edges may be adjacent; the middle component can be a single node.
- A component XOR can be `0`, including when `s1 ^ s2` equals `s2`.
- If all three XORs are equal the score is `0`, the best possible.
- `n = 3`: the only pair of edges leaves three single nodes, and the answer is the spread of their values.
- Any orientation order is fine because both directions of every edge are tried.
