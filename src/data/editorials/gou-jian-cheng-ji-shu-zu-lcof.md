For each `i`, build `B[i]` as the product of every `A[j]` with `j != i`, without using division, for arrays up to 100,000 elements (the total product fits in 32 bits). The naive trap is division: it is explicitly forbidden, and it also breaks on zeros. Recomputing each product independently is `O(n^2)`. The reference fills the output with prefix products, then folds in suffix products.

## The key observation

The product excluding `i` factors into two independent halves: `A[0..i-1]` and `A[i+1..n-1]`. Both can be computed incrementally with a running product, so each element needs one multiplication from each direction.

## Approach

Two passes over the array with two running products:

- Left to right: `left` starts at 1; store it in `ans[i]`, then multiply `left` by `a[i]`. After this pass `ans[i]` is the product of the prefix before `i`.
- Right to left: `right` starts at 1; multiply `ans[i]` by `right`, then multiply `right` by `a[i]`. After this pass `ans[i]` is prefix times suffix.

```text
n = len(a)
ans = [0] * n
left = 1
for i in 0..n-1:
    ans[i] = left
    left *= a[i]
right = 1
for i = n-1 down to 0:
    ans[i] *= right
    right *= a[i]
return ans
```

Before iteration `i` of the first pass, `left` is the product of `a[0..i-1]` (the empty product 1 when `i = 0`). Before iteration `i` of the second pass, `right` is the product of `a[i+1..n-1]`. After both passes, `ans[i] = (a[0..i-1]) * (a[i+1..n-1])` - exactly the definition. No division is used, so zeros need no special casing.

## Complexity

- **Time:** `O(n)` - two passes.
- **Space:** `O(1)` extra beyond the output array.

## Edge cases

- Empty array: the loops do not run, returns `[]`.
- Single element: returns `[1]`, the empty product.
- One zero: the zero position gets the product of the rest; every other position is 0.
- Two or more zeros: every entry is 0.
- Negative values: the sign falls out of the running products.
- Typed languages should accumulate in 64 bits: with a zero present the full product is 0, so the 32-bit guarantee says nothing about the prefix and suffix products of the non-zero elements.
