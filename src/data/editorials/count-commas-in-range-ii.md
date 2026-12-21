You are given `n <= 10^15`. Same comma rule as before: a comma after every three digits from the right, none below four digits. Now `n` can be far beyond six digits, so numbers can carry several commas. The trap is to format and count per number, which is `O(n)` at `10^15` - impossible.

## The key observation

A number with `d` digits carries `floor((d - 1) / 3)` commas. Summing over all numbers equals summing, over each `k >= 1`, the count of numbers that carry at least `k` commas - and a number carries at least `k` commas exactly when it is at least `1000^k`. So the total is `sum over k of (n - 1000^k + 1)` for every `1000^k <= n`.

## Approach

1. Start `ans = 0` and `x = 1000`.
2. While `x <= n`: add `n - x + 1` to `ans`, then `x *= 1000`.
3. Return `ans`.

```text
countCommas(n):
    ans = 0
    for x = 1000; x <= n; x *= 1000:
        ans += n - x + 1
    return ans
```

Each iteration counts the integers in `[1000^k, n]`, which are exactly the numbers with at least `k` commas; a number with `c` commas is counted once for each `k <= c`, i.e. exactly `c` times, matching its comma count. The loop runs about five times for `n <= 10^15` since `1000^5 = 10^15`. For example, `n = 1002` gives 3: only `k = 1` contributes, counting 1000, 1001, 1002. The threshold `1000^k` is the smallest number with `3k + 1` digits, the first that needs `k` commas, so the loop bounds are exact and no number is ever counted with the wrong multiplicity.

## Complexity

- **Time:** `O(log n)` - roughly `log_1000(n)` iterations.
- **Space:** `O(1)`.

## Edge cases

- `n < 1000`: 0.
- `n == 1000`: 1.
- `n == 10^15`: the loop runs for `x = 1000, 10^6, 10^9, 10^12, 10^15`.
- Sums up to about `5 * 10^15`: use 64-bit arithmetic.