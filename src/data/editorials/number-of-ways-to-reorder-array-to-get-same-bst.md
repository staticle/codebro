Given a permutation `nums`, count how many of its permutations build exactly the same BST when inserted left to right, modulo `10^9 + 7`. The original order is included in the count but must be excluded from the answer. With `n` up to 1000, enumerating permutations is hopeless; the key is that only the relative order within each subtree matters, and the two subtrees can be interleaved freely.

## Approach

- Precompute binomial coefficients `C[i][j]` up to `n` with Pascal's rule, modulo `10^9 + 7`.
- `dfs(list)`: if the list has fewer than two elements, return `1`.
- The root is `list[0]`; partition the rest into `left` (smaller) and `right` (larger), preserving their order.
- Let `m = len(left)`, `n = len(right)`. Return `C[m+n][m] * dfs(left) * dfs(right)` modulo the prime.
- The final answer is `(dfs(nums) - 1 + mod) % mod`, removing the original permutation.

```text
build Pascal's triangle C up to n, modulo 1e9+7

dfs(list):
    if len(list) < 2: return 1
    root = list[0]
    left = elements of list[1:] less than root
    right = elements of list[1:] greater than root
    m = len(left); n = len(right)
    return C[m+n][m] * dfs(left) * dfs(right)  (mod)

return (dfs(nums) - 1 + mod) % mod
```

The first inserted element becomes the root, so every valid permutation must start with it. All smaller elements enter the left subtree and all larger ones the right, regardless of how the two sides are interleaved: an element's insertion path only sees the root plus elements from its own side. Therefore a permutation is valid iff each side's subsequence is valid for its subtree. If the left and right subtrees have `a` and `b` valid orders, every interleaving that preserves each side's internal order is valid, and there are `C(a+b, a)` of them; every valid permutation arises this way exactly once. Multiplying over the recursion counts them all, and subtracting one removes the original order. The modulus is prime and no division is used, so the arithmetic is safe.

## Complexity

- **Time:** `O(n^2)` worst case - the Pascal table is `O(n^2)`, and a skewed tree makes the recursive scans sum to `O(n^2)` as well (a balanced tree is `O(n log n)`).
- **Space:** `O(n^2)` for the binomial table plus `O(n)` recursion depth and temporary lists.

## Edge cases

- `n = 1`: `dfs` returns `1`, so the answer is `0`.
- Sorted ascending or descending input: the BST is a chain with a unique valid order, so the answer is `0`.
- All values distinct by constraint, so the root comparisons never tie.
- Modular subtraction: add `mod` before taking the remainder to avoid a negative result.
