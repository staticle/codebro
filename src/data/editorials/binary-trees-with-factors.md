We count binary trees whose node values come from `arr` (each value may be reused any number of times), where every non-leaf node's value equals the product of its two children's values. The count can be astronomically large, so it is returned modulo $10^9+7$. The naive trap is to generate trees: the same subtree gets rebuilt from many parents, and the branching is exponential. With at most 1000 array values, an $O(n^2)$ dynamic program over values is the intended shape.

## The key observation

Every value in `arr` is greater than 1, so a child's value is strictly smaller than its parent's: if $b \cdot c = a$ with $b, c > 1$, then $b < a$ and $c < a$. Sorting `arr` therefore orders every subtree before its parents, and a table `f[i]` = number of trees rooted at `arr[i]` can be filled left to right.

## Approach

Sort `arr` and build a map from value to index. Initialize every `f[i]` to 1, the single-node tree. For each root value `a = arr[i]`, try every smaller value `b = arr[j]` as the left child's root: if `a % b == 0` and the quotient `c = a / b` is also in the array at index `k`, then each tree rooted at `b` can pair with each tree rooted at `c` to form a distinct tree rooted at `a`, adding `f[j] * f[k]`. Reduce modulo $10^9+7$ after each addition. The answer is the sum of all `f[i]`.

```text
sort arr
index = { arr[i]: i }
f = [1] * n
for i in 0..n-1:
    a = arr[i]
    for j in 0..i-1:
        b = arr[j]
        if a % b == 0 and (a / b) in index:
            k = index[a / b]
            f[i] = (f[i] + f[j] * f[k]) mod M
return sum(f) mod M
```

By induction over sorted order: a tree rooted at `a` is either a leaf, or has an ordered pair of child subtrees whose root values `b`, `c` multiply to `a`. Both `b` and `c` are smaller than `a` and already computed, and the nested loops visit every ordered pair exactly once - `j` fixes the left child's root and the quotient fixes the right. The product `f[j] * f[k]` counts distinct trees because left and right subtrees are chosen independently and the pair is ordered. Summing over roots partitions all trees by their root value, so nothing is missed or counted twice.

## Complexity

- **Time:** $O(n^2)$ - all pairs of array values with $O(1)$ map lookups.
- **Space:** $O(n)$ for the table and the index map.

## Edge cases

- `arr = [2]`: one tree, answer 1.
- A value with no factor pair in the array contributes exactly its leaf tree.
- `arr = [2,4]`: 3 - `[2]`, `[4]`, and `[4, 2, 2]`.
- Different factor pairs of the same value (say $12 = 3 \cdot 4 = 2 \cdot 6$) are counted separately, and so are swapped pairs when both factors are present.
- `f[j] * f[k]` can overflow 32-bit integers before the modulo is applied - use a wider type.
