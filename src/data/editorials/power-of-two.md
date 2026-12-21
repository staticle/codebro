Decide whether an integer $n$ is exactly $2^x$ for some $x \ge 0$. The range is the whole signed 32-bit span, including zero and negatives, and the follow-up asks for a solution without loops or recursion. The naive loop dividing by two is correct but violates the follow-up, and the naive trap in the bit trick is forgetting the sign guard: `0 & (0 - 1)` is `0`, so a bare bit test wrongly reports zero as a power of two, and `-2^31` has a single set bit in two's complement despite not being a positive power.

## Approach

A positive power of two has exactly one set bit in binary. Subtracting one borrows from that bit: the set bit becomes zero and every lower bit becomes one, while higher bits are unchanged. AND-ing `n` with `n - 1` therefore clears the lowest set bit. If `n` had exactly one set bit the result is zero; otherwise the result keeps the remaining set bits. So the test is `n > 0 and (n & (n - 1)) == 0`.

```text
return n > 0 and (n & (n - 1)) == 0
```

Why is it exact? For $n > 0$ with $k$ set bits, $n-1$ flips the lowest set bit to 0 and all lower zeros to ones, leaving higher bits alone; the AND agrees with $n$ above that bit and is zero at and below it, so it has exactly $k-1$ set bits. Hence the AND is zero iff $k = 1$ iff $n = 2^j$. Conversely, every $2^j$ has one set bit and passes, including $1 = 2^0$, where $n - 1 = 0$. The guard `n > 0` excludes zero, whose AND is also zero, and negatives, whose two's-complement representation can have a single set bit without being a power of two.

## Complexity

- **Time:** $O(1)$ - a comparison and two bit operations on one word.
- **Space:** $O(1)$.

## Edge cases

- `0`: false, thanks to the guard.
- `1`: true ($2^0$); `1 & 0 = 0`.
- Negative values, including `-2^31`: false, excluded by the guard.
- `2^30`, the largest power in range: true.
- `2^31 - 1` (all ones): false, many set bits.
