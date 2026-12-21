An ideal array of length `n` uses values `1..maxValue`, and each element is divisible by the one before it. Count them modulo `10^9 + 7`, with `n, maxValue <= 10^4`. The naive trap is a DP over `(position, last value)` with divisor transitions: `10^8` states and far more transitions, and it ignores how rigid the value sequence really is.

## The key observation

An ideal array is nondecreasing. Its distinct values form a strictly increasing chain `v_1 < v_2 < ... < v_j` where `v_t` divides `v_{t+1}`; because the values are distinct the ratio is at least 2, so `j <= 14` when `maxValue <= 10^4` (`2^13 = 8192`, `2^14 = 16384`). Conversely, any such chain plus a composition of `n` into `j` positive run lengths - how many positions each distinct value occupies - builds exactly one ideal array. So the count separates into "how many chains" times "how many ways to distribute positions".

## Approach

- `f[i][j]`: number of divisibility chains of length `j` ending at value `i`. Start with `f[i][1] = 1` for every `i`.
- Extend layer by layer: for `j = 1..14`, for every `i` and every multiple `k*i <= maxValue` with `k >= 2`, add `f[i][j]` to `f[k*i][j+1]`.
- Build Pascal's triangle `C[p][q]` up to `p = n-1`, `q = 15`, modulo `10^9 + 7`.
- Sum `f[i][j] * C[n-1][j-1]` over all `i` and `j`.

```text
C[p][q] = binomial(p, q)          # Pascal, p <= n-1, q <= 15
f[i][1] = 1 for i = 1..maxValue
for j = 1 to 14:
    for i = 1 to maxValue:
        for k = 2 while k * i <= maxValue:
            f[k * i][j + 1] += f[i][j]
ans = 0
for i = 1 to maxValue:
    for j = 1 to 15:
        ans += f[i][j] * C[n - 1][j - 1]
return ans mod (10^9 + 7)
```

The mapping from arrays to pairs is a bijection: an ideal array determines its chain of distinct values and the length of each value's block, and a chain together with a composition determines the array. `f[i][j]` counts chains of length `j` by construction - each is a chain of length `j-1` ending at a divisor `i`, extended to a multiple `k*i` with `k >= 2` - and stars and bars gives `C[n-1][j-1]` compositions of `n` into `j` positive parts. Each pair is counted once, so the sum is exact.

## Complexity

- **Time:** `O(14 * maxValue * log maxValue + 15n)` - the inner multiple loop runs `maxValue/i` times and `sum maxValue/i = maxValue * H(maxValue)`; the binomial table is `O(15n)`.
- **Space:** `O(15 * maxValue + 15n)` for `f` and `C`.

## Edge cases

- `maxValue = 1`: only the chain `[1]`, answer `1`.
- The `j = 1` terms contribute `maxValue` - the constant arrays.
- `n = 2`: every chain of length 1 or 2 contributes once (`C[1][0] = C[1][1] = 1`); `n = 2, maxValue = 5` gives `5 + 5 = 10`.
- Chain length is capped at 15 columns; values at least double per step, so even `maxValue = 10^4` needs at most 14.
- All sums are taken modulo `10^9 + 7`, so entries stay small despite the enormous true counts.
