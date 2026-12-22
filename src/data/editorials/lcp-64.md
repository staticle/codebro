Each node has a light and three switches: switch 1 toggles the node, switch 2 toggles its whole subtree, switch 3 toggles the node and its two children. Every light must end off, with up to $10^5$ nodes. Greedily fixing lights top-down fails because switch 3 couples a node with its children and switch 2 reaches arbitrarily deep, so a press that looks bad locally can save many presses below. The reference is a tree DP that carries the only two pieces of outside information a subtree can feel.

## The key observation

Presses outside a subtree can affect it in exactly two ways: a switch-2 press at a proper ancestor toggles every node in the subtree (parity `a`), and a switch-3 press at the parent toggles only the subtree's root (parity `b`). Nothing else crosses the boundary. So each node has four states `(a, b)`.

## Approach

- `dfs(v)` returns `f[a][b]`, the minimum presses inside the subtree to turn it all off given the two outside parities; the reference packs `(a, b)` as `s = a + 2b`.
- For each state, try the four `(x2, x3)` choices for pressing switches 2 and 3 at `v`.
- Switch 1 is then forced: `x1 = val XOR a XOR b XOR x2 XOR x3`, which is `1` exactly when `v`'s light would otherwise stay on.
- Both children receive `(a XOR x2, x3)`, so their costs pair at the same index: `left[...] + right[...]`.
- The answer is `f[0][0]` at the root.

```text
dfs(v):
    if v is null: return [0, 0, 0, 0]
    L = dfs(v.left); R = dfs(v.right)
    for a, b in {0,1} x {0,1}:
        f[a][b] = INF
        for x2, x3 in {0,1} x {0,1}:
            x1 = v.val XOR a XOR b XOR x2 XOR x3
            f[a][b] = min(f[a][b], x1 + x2 + x3 + L[a XOR x2][x3] + R[a XOR x2][x3])
    return f
```

Induct on the subtree height. Assume both children return correct tables for every outside parity. For fixed `(a, b)` and a fixed choice `(x2, x3)`, `v`'s light is `val XOR a XOR b XOR x2 XOR x3 XOR x1`, so the forced `x1` is the cheapest (and only) way to leave it off, and the children face exactly `(a XOR x2, x3)`. Taking the minimum over all four choices covers every combination of presses at `v`, so `f[a][b]` is optimal. At the root there is no outside, hence state `(0, 0)`.

## Complexity

- **Time:** `O(n)` - each node does a constant amount of work for four states.
- **Space:** `O(h)` recursion depth, `O(n)` for a skewed tree, with `O(1)` per frame.

## Edge cases

- A single node: one press of switch 1 if it is on, else zero.
- An empty child contributes a zero table, so leaves fall out of the same recurrence.
- Already all off: the answer is `0`.
- Deep skewed trees: the recursion depth equals the node count.
- Root on with both children off: pressing switch 3 can beat three separate fixes.
