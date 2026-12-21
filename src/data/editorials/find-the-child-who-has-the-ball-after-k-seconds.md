`n` children stand in a line, child `0` starts with the ball and passes it right; at either end the direction reverses, and we return the holder after `k` seconds. Here `n` and `k` are at most 50, so simulating one pass per second would pass, but the reference solution is `O(1)` - the same formula the large-`k` version of the problem needs, so it is worth understanding.

## The key observation

The holder traces a triangular wave: `0, 1, ..., n-1, n-2, ..., 1, 0, 1, ...`. One trip from one end to the other takes `n - 1` seconds, so the whole motion has period `2(n - 1)`. Writing `k = q(n - 1) + r`, `q` counts completed half-traversals and `r` is the offset from the turning point we are leaving.

## Approach

- Compute `q, r = divmod(k, n - 1)`.
- If `q` is even, the ball left child `0` heading right, so the holder is `r`.
- If `q` is odd, the ball left child `n - 1` heading left, so the holder is `n - 1 - r`.

```text
q, r = divmod(k, n - 1)
if q is odd:
    return n - 1 - r
return r
```

Induct on `q`: at time `q(n - 1)` the ball sits at an endpoint - `0` when `q` is even (having bounced there and about to head right), `n - 1` when `q` is odd (about to head left). During the next block of `n - 1` seconds it moves one child per second in that direction, so after `r` more seconds its position is `r` or `n - 1 - r` respectively. At `r = n - 1` the next block begins at the opposite endpoint with the direction flipped, which is exactly what incrementing `q` describes. Hence the formula matches the simulated walk for all `k`.

## Complexity

- **Time:** `O(1)` - one division and a parity check.
- **Space:** `O(1)`.

## Edge cases

- `k < n - 1`: `q = 0`, answer `k` (still moving right).
- `k = n - 1`: `q = 1, r = 0`, answer `n - 1` (first bounce).
- `k = 2(n - 1)`: `q = 2, r = 0`, back to `0`.
- `n = 2`: `n - 1 = 1`, so the answer alternates `0, 1, 0, 1, ...` with the parity of `k`.
- `k = 0` is not in the constraints but the formula returns `0`, as expected.
