Each operation subtracts `2^i + num2` for some `i` in `[0, 60]`, and we want the fewest operations bringing `num1` to exactly 0, or `-1`. Doing BFS over values up to $10^9$ is the naive trap; the reachable set is huge but highly structured. The constraint that matters is the power-of-two term: after `k` operations, the subtracted total is `k * num2` plus a sum of `k` powers of two.

## The key observation

After `k` operations, `num1 = k * num2 + sum of k powers of two`. Setting `x = num1 - k * num2`, the question becomes: can `x` be written as the sum of exactly `k` powers of two (repetitions allowed)? A non-negative integer `x` admits such a representation iff `popcount(x) <= k <= x`.

- The minimum number of powers is `popcount(x)`, one per set bit.
- Splitting `2^e` into two copies of `2^(e-1)` raises the count by exactly one, and splitting everything down to ones reaches `x` terms.
- Every count in between is reachable by doing some of those splits, so the condition is also sufficient.

## Approach

Try `k = 1, 2, 3, ...`. For each, compute `x = num1 - k * num2`. Once `x < 0` no larger `k` can help in that direction, so stop and return `-1` if nothing matched. Otherwise return the first `k` satisfying `popcount(x) <= k <= x` - the smallest number of operations, since `k` is tried in increasing order.

```text
for k = 1, 2, ...:
    x = num1 - k * num2
    if x < 0: break
    if popcount(x) <= k <= x: return k
return -1
```

Why the first hit is optimal: every feasible solution with `k` operations corresponds to a representation of `x` as `k` powers, and the characterization above says exactly when one exists. Trying `k` in order means the first success is the minimum. The loop terminates: if `num2 >= 0`, `x` eventually goes negative and the loop breaks; if `num2 < 0`, `x` grows with `k`, so once `k` exceeds the bit length of `x` both inequalities hold.

## Complexity

- **Time:** `O(K * log num1)` where `K` is the number of tried values; each try is a popcount. `K` is small - for `k` around 60 either `x < 0` or `x` fits in about 60 bits, so `popcount(x) <= k`, and the `k <= x` side settles within a few more steps.
- **Space:** `O(1)`.

## Edge cases

- `num1 = 5, num2 = 7`: `k = 1` gives `x = -2`, so the loop breaks immediately and returns `-1`.
- `x == 0`: `popcount(0) = 0 <= k` but `k <= 0` is false, correctly rejecting it - `k >= 1` powers of two cannot sum to zero.
- Negative `num2`: subtraction adds, `x` grows, and the loop keeps going until the inequalities hold.
- Large `num2`: `x` turns negative after one or two steps.
- Exponents are capped at 60, but any power needed here is far below `2^60` because `x <= num1 + k * |num2|` stays small for the successful `k`.
