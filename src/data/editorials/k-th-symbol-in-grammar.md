We build rows of a grammar where row 1 is `0` and every later row replaces `0` with `01` and `1` with `10`, and we want the `k`-th symbol of row `n`. Row `n` has $2^{n-1}$ symbols, so with `n` up to 30 constructing the row is infeasible - the naive trap is to generate rows until row `n`, which is exponential in `n` and needs gigabytes for `n = 30`.

## The key observation

The replacement rule is applied to each symbol independently, so row `n` is row `n-1` followed by its bitwise complement. Its length is $2^{n-1}$, and the first half of row `n` is exactly row `n-1`. The second half is the complement of row `n-1`. Therefore the position of `k` decides whether we recurse into the same index or into the mirrored index with the answer flipped.

## Approach

- Base case: row 1 has one symbol, `0`.
- `half = 2^(n-2)` is the length of row `n-1` (and of each half of row `n`).
- If `k <= half`, the symbol is the `k`-th symbol of row `n-1`: recurse with `(n-1, k)`.
- Otherwise it is the complement of the `(k - half)`-th symbol of row `n-1`: recurse with `(n-1, k - half)` and XOR the result with 1.
- Return the result.

```text
kth(n, k):
    if n == 1: return 0
    half = 1 << (n - 2)
    if k <= half:
        return kth(n - 1, k)
    return kth(n - 1, k - half) ^ 1
```

The invariant is that `kth(n, k)` returns the `k`-th symbol of row `n` for valid `k`. The base is the definition of row 1. For the step, row `n` is the concatenation of row `n-1` and its complement, so a `k` in the first half maps to the same position in row `n-1`, and a `k` in the second half maps to position `k - half` with the bit flipped - which is exactly what `^ 1` computes. Each recursion lowers `n` by one, so it terminates at the base case, and induction over `n` proves correctness. XOR 1 is used rather than `1 - bit` because the values are exactly 0 and 1.

## Complexity

- **Time:** `O(n)` - one recursive call per row, each `O(1)`.
- **Space:** `O(n)` recursion stack; an iterative loop would reduce it to `O(1)`.

## Edge cases

- `n = 1, k = 1`: base case returns 0.
- `n = 2`: `k = 1` returns 0, `k = 2` returns `0 ^ 1 = 1`.
- `k` at the last position of row `n` (`k = 2^(n-1)`): takes the second branch all the way down, flipping at every level.
- `k` at the midpoint (`k = 2^(n-2)`): takes the first branch, since the comparison is `<=`.
- `n = 30`: `1 << 28` fits comfortably in 32-bit integers, and the constraint `k <= 2^n - 1` keeps the recursion in range.
