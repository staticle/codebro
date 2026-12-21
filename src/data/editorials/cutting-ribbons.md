Given `ribbons` and a target `k`, cut ribbons into pieces of one common positive integer length `x`, discarding leftovers, so that at least `k` pieces exist, and maximize `x`. With up to $10^5$ ribbons of length up to $10^5$ and $k$ up to $10^9$, testing every candidate length against every ribbon costs about $10^{10}$ divisions. The naive traps are simulating the cuts, or binary searching with a lower midpoint, which stalls when the range collapses to two values and can return a length that yields only $k-1$ pieces.

## Approach

For a fixed `x` the piece count is exactly $\sum_i \lfloor \text{ribbons}[i] / x \rfloor$: each ribbon gives that many whole pieces and the remainder is discarded. This count is non-increasing in `x`, so feasibility is monotone - if length `x` works, every smaller positive length works too. Binary search the largest feasible length on `[0, max(ribbons)]`.

1. Set `left = 0` and `right = max(ribbons)`.
2. While `left < right`, take the upper midpoint `mid = (left + right + 1) >> 1`.
3. Count pieces of length `mid`.
4. If the count is at least `k`, `mid` is feasible: `left = mid`. Otherwise `right = mid - 1`.

The upper midpoint matters: with `left` feasible and `right = left + 1`, a lower midpoint would equal `left` forever. Inside the loop `mid` is always at least 1, so division is safe.

```text
maxLength(ribbons, k):
    left = 0
    right = max(ribbons)
    while left < right:
        mid = (left + right + 1) / 2   // integer division
        cnt = 0
        for x in ribbons:
            cnt += x / mid
        if cnt >= k:
            left = mid
        else:
            right = mid - 1
    return left
```

`left` is never larger than the true answer: it is only assigned a length that produced at least `k` pieces, and monotonicity then rules out anything smaller being optimal. `right` bounds the answer from above - it starts at the longest ribbon and is only lowered after a failed count, at which point every length above `mid` is infeasible too. When `left == right` the single remaining length is feasible, or the answer is `0` because even `x = 1` cannot produce `k` pieces.

## Complexity

- **Time:** $O(n \log(\max \text{ribbons}))$ - each of the $O(\log 10^5)$ probes scans all ribbons; the Rust reference exits a probe early once the count reaches `k`.
- **Space:** $O(1)$ - two bounds and a counter.

## Edge cases

- `k = 1`: the answer is the longest ribbon.
- Not enough total length (`k` larger than the sum of all ribbons): `0`.
- A single ribbon: the answer is `ribbons[0] // k`.
- Equal ribbons of length `L`: the answer is `L // ceil(k / n)`.
- `k` up to $10^9$: the search is still logarithmic in the ribbon length.
- The piece count can reach $10^{10}$, so fixed-width languages accumulate it in a wide integer where needed.
