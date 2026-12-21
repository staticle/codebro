`prevRoom[i]` is the parent of room `i` and `prevRoom[0] = -1`, so the rooms form a tree rooted at 0. A build order is an ordering of the rooms where every parent appears before its children - a linear extension of the tree order. With `n` up to `10^5`, the naive traps are enumerating permutations (`n!`) or dynamic programming over subsets (`2^n`). What matters is that the tree decomposes: orders inside different child subtrees are independent, and the only interaction is how they interleave.

## The key observation

Fix a node `u` with children `v_1..v_c`, and suppose child subtree `v_j` has `s_j` nodes and `w_j` valid internal orders. Any valid order of `u`'s subtree starts with `u` (it must precede everything below it), then interleaves the `c` child sequences while preserving each sequence's internal order. Choosing the interleaving is a multinomial choice: `(s_1 + ... + s_c)! / (s_1! ... s_c!)`, and the internal orders contribute `w_1 * ... * w_c` independently.

## Approach

The reference runs a post-order DFS that returns the subtree size and multiplies binomial coefficients into one accumulator. Processing children one at a time, if `total` nodes have already been merged and the next child contributes `s`, the new interleavings number `C(total + s, s)`.

```text
answer = 1
function size(u):
    total = 0
    for v in children(u):
        s = size(v)
        if total != 0:
            answer = answer * choose(total + s, s) mod 1e9+7
        total += s
    return total + 1
size(0)
return answer
```

The product `C(s_1, s_1) * C(s_1+s_2, s_2) * ...` telescopes to the multinomial, and the `total != 0` guard just skips the trivial first factor `C(s_1, s_1) = 1`. By induction on subtree height: the order of `u`'s subtree is determined by `u`'s position (first) plus the interleaving, every interleaving of valid child orders is valid because children never constrain each other, and distinct choices give distinct orders. So `size(u)` returns the subtree size and the accumulator holds the product of the local factors over the whole tree.

Equivalently, the hook-length formula for trees gives `n! / product of all subtree sizes`; the binomial product is the same number without modular division.

## Complexity

- **Time:** `O(n)` - each node visited once; a binomial is `O(1)` after `O(n)` factorial precomputation.
- **Space:** `O(n)` for the tree, factorials and the recursion.

## Edge cases

- A chain (`prevRoom = [-1,0,1,...]`): one order - each node has a single child and every binomial is 1.
- A star (`prevRoom = [-1,0,0,...]`): `(n-1)!` orders, any permutation of the leaves.
- Deep chains can exceed a language's recursion limit; an explicit stack computes the same post-order.
- The result is taken modulo `10^9 + 7`; the multinomial's division is never done directly - Python's exact `comb` handles it, and fixed-width languages use factorials with modular inverses.
