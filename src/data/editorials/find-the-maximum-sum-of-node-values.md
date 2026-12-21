Each operation picks an edge and XORs both endpoints with `k`, any number of times; maximize the total. With `n` up to `2 * 10^4` and a whole tree of edges, the trap is a DP over edges that tracks which endpoint was flipped - the tree structure actually cancels out, and only the parity of how many nodes end up XORed matters.

## The key observation

An operation flips the "XORed" parity of exactly two nodes, so the set of nodes XORed an odd number of times always has even size. Conversely, every even-size set is achievable: pair the nodes up arbitrarily, and toggling every edge on the tree path between a pair flips exactly the pair's endpoints in total (internal nodes get flipped twice) - and parity is all that matters, since XORing a node twice restores its value. Hence the problem is: choose a subset of nodes of **even** cardinality to replace by `x ^ k`, maximizing the sum. The edges are irrelevant.

## Approach

- Dynamic programming over the nodes with two states: `f0` = best sum when an even number of processed nodes have been XORed, `f1` = best with an odd number.
- Start `f0 = 0`, `f1 = -infinity` (with no nodes processed, odd is impossible).
- For each value `x`, either keep it (`x`, parity unchanged) or XOR it (`x ^ k`, parity flipped): `f0' = max(f0 + x, f1 + (x ^ k))` and `f1' = max(f1 + x, f0 + (x ^ k))`.
- Return `f0`.

```text
f0 = 0, f1 = -infinity
for x in nums:
    f0, f1 = max(f0 + x, f1 + (x ^ k)), max(f1 + x, f0 + (x ^ k))
return f0
```

The invariant is that after processing a prefix, `fp` is the maximum sum over assignments of that prefix with exactly parity `p` (even or odd) of XORed nodes. Each node is decided exactly once, and the two transitions are exhaustive - keep or XOR - so induction gives the invariant. The final answer must have even parity, so `f0` is returned and `f1` is discarded. Note that `x ^ k` can be smaller than `x`; the DP simply prefers `x` unless the parity state makes the flip worthwhile.

## Complexity

- **Time:** `O(n)` - one constant-time transition per node.
- **Space:** `O(1)` - two DP values; the edges are never even stored.

## Edge cases

- Every `x ^ k < x`: no flips, answer is the plain sum.
- An odd number of positive gains: the DP drops the smallest gain or adds the cheapest loss, whichever is better.
- `n = 2`: both nodes are flipped or neither.
- All values zero: the answer is 0.
- A path and a star with the same values give the same answer - the shape of the tree never matters.
- Sums up to `2 * 10^4 * 10^9 = 2 * 10^13`: use 64-bit integers.
