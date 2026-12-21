Find the length of the smallest repunit (`1`, `11`, `111`, ...) divisible by `k`, or `-1`. The note warns that the number may not fit in 64 bits, so building the repunit as an integer is the naive trap - it overflows long before the answer could be found. The fix: divisibility only depends on the remainder, and the remainder can be updated one digit at a time.

## The key observation

If `r` is the remainder of the current repunit modulo `k`, appending a `1` gives `(10 * r + 1) % k`. So we can track remainders with tiny integers.

## Approach

1. Start with `n = 1 % k` (the remainder of the one-digit repunit).
2. For `i = 1` to `k`: if `n == 0`, the repunit of length `i` is divisible - return `i`. Otherwise update `n = (n * 10 + 1) % k`.
3. If the loop finishes, return `-1`.

Trying at most `k` lengths is enough by the pigeonhole principle: there are only `k` possible remainders. If none of the first `k` remainders is zero, two of them coincide, and because the update is deterministic the sequence cycles forever without ever reaching zero. (In fact, if `k` is divisible by 2 or 5 no repunit can work at all, since repunits are coprime to 10 - but the bound handles that automatically.)

```text
smallestRepunitDivByK(k):
    n = 1 % k
    for i = 1 .. k:
        if n == 0: return i
        n = (n * 10 + 1) % k
    return -1
```

Correctness: by induction, after `i - 1` updates `n` is the remainder of the `i`-digit repunit modulo `k`, so returning `i` when `n == 0` returns the first divisible length. The pigeonhole argument shows no answer exists beyond `k` lengths, so `-1` is correct when the loop ends.

## Complexity

- **Time:** `O(k)` - at most `k` constant-time iterations.
- **Space:** `O(1)` - two integers.

## Edge cases

- `k = 1`: `n = 0`, returns `1`.
- `k` even or a multiple of 5: returns `-1`.
- `k = 3`: returns `3` (`111`).
- `k = 7`: returns `6` (`111111`).
- `k = 9`: returns `9`.
- The remainder never overflows, regardless of how long the repunit would be.
