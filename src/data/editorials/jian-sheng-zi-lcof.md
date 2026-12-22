Cut a rope of integer length `n` into `m >= 2` integer segments and maximize the product of their lengths. With `n <= 58` the search space is small enough for dynamic programming, and the product still fits a 32-bit integer (the maximum is $3^{18} \cdot 4 \approx 1.55 \times 10^9$). The naive trap is a greedy "always cut off the biggest possible piece", or a DP that forgets the option of leaving the remainder uncut - for `i = 2` the best product is 1, which is smaller than 2 itself, so `dp[i - j] * j` alone is not enough.

## Approach

Bottom-up DP where `dp[i]` is the best product obtainable from a rope of length `i` after at least one cut. For every `i`, try every first-segment length `j` from 1 to `i - 1`; the rest of the rope, `i - j`, can either stay uncut (contributing `(i - j) * j`) or be cut optimally (contributing `dp[i - j] * j`). Take the maximum over all `j` and both options.

```text
dp = array of n + 1 ones
for i in 2..n:
    for j in 1..i-1:
        dp[i] = max(dp[i], dp[i - j] * j, (i - j) * j)
return dp[n]
```

## Correctness

Claim: after the outer loop reaches `i`, `dp[i]` equals the maximum product over all ways to split `i` into at least two positive parts. Any such split has some segment of length `j`; the remaining parts form a split of `i - j` into one or more parts. If there is exactly one remaining part it contributes `(i - j) * j`; if there are several, their best product is `dp[i - j]` by induction, contributing `dp[i - j] * j`. The loop tries every `j`, so it covers every split, and every candidate it considers corresponds to a real split. `dp[1] = 1` is the base (a single part, no cut), and the recurrence for `i = 2` gives `max(1, 1 * 1, 1 * 1) = 1`.

## Complexity

- **Time:** `O(n^2)` - about `n^2 / 2` inner iterations.
- **Space:** `O(n)` for the table.

## Edge cases

- `n = 2`: 1 (segments 1 + 1).
- `n = 3`: 2 (1 + 2).
- `n = 4`: 4 (2 + 2), which beats 3 + 1.
- `n = 10`: 36 (3 + 3 + 4).
- The problem requires `m > 1`, so `dp[n]` must never be the "no cut" value `n` - the initialization `dp[i] = 1` enforces that a cut always happens.
