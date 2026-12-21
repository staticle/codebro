We need the number of ways to express `n` as a sum of consecutive positive integers, with `n` up to $10^9$. A sliding window over the run's endpoints is $O(n)$ - a billion steps at the limit, the naive trap. The length of the run is the key variable: a run of length `k` has sum at least $1 + 2 + \dots + k = k(k+1)/2$, so only $O(\sqrt n)$ lengths are even possible.

## The key observation

If a run has length `k` and starts at `a >= 1`, then $n = k(2a + k - 1)/2$, so $2n = k(2a + k - 1)$. Conversely, for a given `k`, `a` is forced: $a = (2n/k - k + 1)/2$. So runs of length `k` exist exactly when `k` divides `2n`, the quotient makes `2a` even, and `a >= 1`. The last condition is equivalent to $2n \ge k(k+1)$, so only `k` with $k(k+1) \le 2n$ need checking - about $2\sqrt n$ values.

## Approach

Set `m = 2n`. Loop `k` upward while `k * (k + 1) <= m`. For each `k`, check `m % k == 0` and `(m / k - k + 1) % 2 == 0`; if both hold, increment the answer. Return it.

```text
m = 2 * n
ans = 0
k = 1
while k * (k + 1) <= m:
    if m % k == 0 and (m / k - k + 1) % 2 == 0:
        ans += 1
    k += 1
return ans
```

Each valid `k` yields exactly one `a`, and the run `a, a+1, ..., a+k-1` sums to `n` by the same equation - so valid lengths and runs are in bijection, and counting valid `k` counts representations. The loop bound only excludes lengths whose forced `a` would be at most 0, so no representation is missed. `k = 1` always passes with `a = n`, matching the trivial one-term representation.

## Complexity

- **Time:** $O(\sqrt n)$ - about $\sqrt{2n}$ iterations with constant work each.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: only `[1]`, answer 1.
- `n = 4`: answer 1 - powers of two have no odd factor to build longer runs.
- `n = 5`: `[5]` and `[2, 3]`, answer 2.
- `n = 9`: 3 - `[9]`, `[4, 5]`, `[2, 3, 4]`.
- `n = 15`: 4.
- Large `n` near $10^9$: roughly 44721 iterations, still instant.
