Given an array of integers, return the sign of the product of all its elements: `1` if positive, `-1` if negative, `0` if zero. The obvious approach - multiply everything and inspect the result - is the naive trap. With up to 1000 factors of magnitude up to 100, the true product has up to 2000 digits, so it overflows every fixed-width integer type, and even arbitrary-precision arithmetic would be doing work nobody asked for. The only thing the answer depends on is the *sign*, and the sign of a product is determined by two cheap facts: whether any factor is zero, and how many factors are negative.

## The key observation

A product is zero as soon as one factor is zero. Otherwise its magnitude is positive, so the sign is `-1` exactly when the number of negative factors is odd, and `1` when it is even. Positive factors - including large ones like `100` - never change the sign. So the whole task collapses to counting parity and detecting a zero, both of which stream over the array in one pass.

## Approach

The reference keeps a running sign `ans = 1` and processes each value `v`:

1. If `v == 0`, return `0` immediately - no later factor can undo a zero.
2. If `v < 0`, flip the sign with `ans = -ans`.
3. Otherwise leave `ans` alone and continue.
4. After the loop, return `ans`.

```text
ans = 1
for v in nums:
    if v == 0: return 0
    if v < 0: ans = -ans
return ans
```

The invariant is that after processing a prefix with no zero, `ans` equals the sign of that prefix's product. It holds initially because `1` is the sign of the empty product. A negative factor flips the sign of the product, a positive factor preserves it, and a zero factor makes every extension zero, which justifies returning early rather than continuing. When the loop finishes with no zero seen, the invariant at the full length gives exactly `sign(product)`.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element, and the zero check can end it early.
- **Space:** `O(1)` - only the running sign is stored, compared with `O(n)` digits for the real product.

## Edge cases

- A zero anywhere returns `0`, even if it is the first or last element.
- A single element: `[0]` gives `0`, `[-5]` gives `-1`, `[7]` gives `1`.
- An even number of negatives gives `1`; an odd number gives `-1`.
- All positives never change `ans`, so the result is `1`.
- Values of magnitude `1` are handled like any other - only their sign matters.
