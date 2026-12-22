Given two small integers, compute their score from the number of set bits: the product when `a` has at least as many bits as `b`, and `s2 / s1` (integer division) otherwise. For example `14 = 1110` has 3 set bits and `6 = 110` has 2, so the score is `3 * 2 = 6`. Constraints are tiny (`1 <= a, b <= 100`), so anything correct is fast; the traps are using floating division or forgetting that both inputs are positive, so `s1` is never zero.

## Approach

- Count set bits of `a` into `s1` and of `b` into `s2`, using the language's popcount primitive or a loop over bits.
- If `s1 >= s2`, return `s1 * s2`; otherwise return `s2 / s1` with integer division.

```text
s1 = popcount(a)
s2 = popcount(b)
if s1 >= s2: return s1 * s2
return s2 // s1
```

This is a direct transcription of the definition: the branch matches the two cases exactly, and `s2 / s1` is floor division as specified. Because `a >= 1` and `b >= 1`, both popcounts are at least 1, so the divisor is never zero and the division branch always returns a positive integer. Truncation only matters when `s1` does not divide `s2`, and the statement asks for exactly that. The score depends only on the two popcounts, not on the bit patterns themselves.

## Complexity

- **Time:** `O(1)` with a popcount instruction, `O(log a + log b)` with a loop.
- **Space:** `O(1)`.

## Edge cases

- Equal popcounts: the product branch applies (`s1 >= s2`).
- `s2 < s1`: product as well.
- `s1 = 1` (a power of two): the division branch returns `s2`.
- Non-divisible `s2 / s1`: integer division truncates, as required.
- `a = b`: both branches agree on the product.
