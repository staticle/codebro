You are given an `n x n` matrix, and one operation is allowed any number of times: pick two **adjacent** cells (sharing a border) and multiply both by `-1`. Maximize the total sum of the matrix.

The key constraint is `n >= 2`, so the grid is connected, and every operation touches exactly two cells. The naive trap is to treat the operation as purely geometric - simulating flips, or assuming corners and edges are somehow stuck. Another trap is missing the invariant: the parity of the number of negative entries never changes, because each operation changes that count by `-2`, `0` or `+2`.

## Approach

Two facts settle the problem:

- **Parity is invariant.** Each operation flips two signs, so the parity of the negative count is fixed forever.
- **Any two cells can be flipped together.** Walk a path from cell `u` to cell `v` and apply the operation on each consecutive edge. Interior cells are flipped twice and return to their original sign; only `u` and `v` keep one flip.

If the number of negatives is even, pair them up and flip each pair positive: every entry becomes `|x|`, and the sum is `sum(|x|)`. If the count is odd, at least one entry must stay negative - but we may choose which. Leave the entry with the smallest absolute value negative and make everything else positive, giving `sum(|x|) - 2 * min(|x|)`. A zero entry makes `min(|x|) = 0`, which correctly says the leftover negative can be cancelled for free.

```text
s = 0
neg = 0
mn = infinity
for each x in matrix:
    if x < 0: neg += 1
    s += |x|
    mn = min(mn, |x|)
if neg is even:
    return s
return s - 2 * mn
```

The parity argument bounds the answer: with an even negative count every configuration has sum at most `s`; with an odd count at least one negative entry remains, so the sum is `s - 2 * (|x1| + |x2| + ...)` for the entries left negative, which is at most `s - 2 * mn`. The path-flip construction attains both bounds, and since every reachable configuration is a sign assignment with the same parity as the input, the two cases are exhaustive.

## Complexity

- **Time:** `O(n^2)` - a single pass over all cells.
- **Space:** `O(1)` - three running values.

## Edge cases

- A zero somewhere: `mn = 0`, so an odd number of negatives still yields the full `s`.
- All entries negative with an even count: all can be made positive.
- Odd count with ties for the smallest absolute value: any tied entry may stay negative.
- `n = 2`: the smallest allowed grid; the path argument still applies.
- Large inputs: at `n = 250` and `|x| <= 10^5` the sum reaches `6.25 * 10^9`, so use 64-bit integers.
