Given `n`, we must count the structurally distinct binary search trees that hold exactly the keys `1..n`. The naive trap is to enumerate trees - the count is the Catalan number, already over 1.7 billion at `n = 19`, so enumeration is hopeless. A second trap is to think the actual key values matter: for counting shapes, only how many keys fall on each side of a root matters, because any set of `j` ordered keys has the same number of BST shapes.

## The key observation

Every BST has a root. If the left subtree holds `j` keys, the right subtree holds the remaining `i - j - 1` keys, and the choices of left shape and right shape are independent: any pair combines into exactly one tree with that root. So if `f[i]` is the number of BSTs on `i` keys, then `f[i] = sum over j of f[j] * f[i - j - 1]`, with `f[0] = 1` for the empty subtree.

## Approach

Fill a table `f` from `0` to `n`. The base case `f[0] = 1` represents the single empty tree; it also makes the product correct when one side is empty. For each `i`, try every possible left-subtree size `j` from `0` to `i - 1`, multiply the two subtree counts, and add to `f[i]`. Return `f[n]`.

```text
f = [1] + [0] * n
for i in 0..n:
    for j in 0..i-1:
        f[i] += f[j] * f[i - j - 1]
return f[n]
```

The reference loops `i = 0` as well, which does nothing because the inner range is empty. This recurrence is exactly the Catalan recurrence $C_i = \sum_{j=0}^{i-1} C_j C_{i-1-j}$, so `f[n]` is the `n`-th Catalan number.

Correctness by induction on `i`: every BST on `i` keys has exactly one root and a unique left-subtree size `j`; its left and right subtrees are counted by `f[j]` and `f[i-j-1]` by the induction hypothesis, and the product counts all combinations. Summing over `j` partitions all trees by left size, so nothing is double counted and nothing is missed. The empty tree is the base.

## Complexity

- **Time:** `O(n^2)` - for each `i`, up to `i` multiplications.
- **Space:** `O(n)` for the table.

For `n <= 19`, the `n`-th Catalan number is 1767263190, which fits in a 32-bit signed integer.

## Edge cases

- `n = 1`: one tree, a single node.
- `n = 2`: two trees (root 1 or root 2), matching `f[1] * f[0] + f[0] * f[1]`.
- One side empty: handled by `f[0] = 1`, so a chain with all keys on one side is counted once per shape.
- `n = 19`: the largest allowed input, still within 32-bit range.
