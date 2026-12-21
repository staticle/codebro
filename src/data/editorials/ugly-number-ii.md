Return the `n`-th ugly number, with `n` up to 1690. Testing every integer for ugliness is the naive trap: the 1690th ugly number is over two billion, so scanning candidates costs billions of steps. The useful fact is that every ugly number beyond 1 is exactly 2, 3 or 5 times a smaller ugly number, so the sequence can be generated in order instead of searched.

## The key observation

If `dp` holds the ugly numbers in increasing order, the next one is the smallest not-yet-used product `dp[i]*2`, `dp[j]*3`, `dp[k]*5`. Three pointers track, per factor, the first index whose product has not been emitted.

## Approach

The three-pointer dynamic program (the JavaScript reference):

1. `dp[0] = 1`, `p2 = p3 = p5 = 0`.
2. For `i = 1 .. n-1`, compute `next2 = dp[p2]*2`, `next3 = dp[p3]*3`, `next5 = dp[p5]*5` and set `dp[i]` to their minimum.
3. Advance every pointer whose candidate equals `dp[i]` - all of them on ties.
4. Return `dp[n-1]`.

```text
dp = [1]
p2 = p3 = p5 = 0
for i in 1 .. n-1:
    next2 = dp[p2] * 2
    next3 = dp[p3] * 3
    next5 = dp[p5] * 5
    dp[i] = min(next2, next3, next5)
    if dp[i] == next2: p2 += 1
    if dp[i] == next3: p3 += 1
    if dp[i] == next5: p5 += 1
return dp[n-1]
```

The Python reference solves the same problem with a min-heap seeded with 1 and a seen set: pop the minimum `n` times and push its products by 2, 3 and 5 when unseen. Same sequence, `O(n log n)`.

Invariant: before iteration `i`, `dp[0..i-1]` are the first `i` ugly numbers in sorted order, and for each factor `f`, `p_f` is the smallest index whose product `dp[p_f]*f` has not been emitted. Any ugly number `x > 1` equals `f*y` for some ugly `y < x` and `f` in $\{2,3,5\}$, so the next number after `dp[i-1]` must be one of the three candidates - and the minimum candidate is precisely the smallest unemitted ugly number. Advancing all pointers equal to the minimum prevents duplicates such as $6 = 2 \cdot 3 = 3 \cdot 2$. Induction gives `dp[n-1]` as the `n`-th.

## Complexity

- **Time:** `O(n)` - three comparisons per step, pointers only move forward. The heap alternative is `O(n log n)`.
- **Space:** `O(n)` for `dp` (or the heap).

## Edge cases

- `n = 1`: returns 1.
- Ties at 6, 12, 30: all matching pointers advance, so nothing repeats.
- Products can exceed 32-bit range before the final value is reached; compute candidates in 64-bit or wider.
- `n = 1690` fits comfortably in a signed 32-bit result.
