Throw `n` dice (`n <= 11`) and list the probability of every possible sum, from `n` to `6n`, in increasing order. The naive trap is enumerating all `6^n` outcomes - over 362 million at `n = 11` - and counting them. A DP over (dice count, sum) counts them instead in quadratic time.

## The key observation

The number of ways to roll sum `j` with `i` dice depends only on the counts for `i-1` dice: the last die shows some face `k` in `1..6`, and the first `i-1` dice sum to `j-k`. All `6^n` outcomes are equally likely, so each probability is a count divided by `6^n`.

## Approach

Let `f[i][j]` be the number of ways `i` dice can sum to `j`:

- Base: `f[1][j] = 1` for `j = 1..6`.
- Transition: for `i = 2..n` and `j = i..6i`, `f[i][j] = sum over k = 1..6 of f[i-1][j-k]` (only when `j >= k`).
- Answer: `f[n][j] / 6^n` for `j = n..6n`, which is `5n+1` values.

The bounds `i..6i` skip sums that are impossible with `i` dice.

```text
f = (n+1) x (6n+1) table of zeros
for j in 1..6: f[1][j] = 1
for i in 2..n:
    for j in i..6i:
        for k in 1..6:
            if j - k >= 0: f[i][j] += f[i-1][j-k]
m = 6^n
return [f[n][j] / m for j in n..6n]
```

By induction on `i`, `f[i][j]` counts ordered face sequences. Every `i`-die sequence with sum `j` has a unique last face `k` and a prefix of `i-1` dice summing to `j-k`, and conversely each pair (prefix, `k`) builds exactly one sequence - so summing over `k` is exact. Since each of the `6^n` sequences is equally likely, dividing by `6^n` gives the probability.

## Complexity

- **Time:** `O(n^2)` - about `6 * sum over i of (5i+1)` transitions, i.e. `O(n^2)` with the constant 6.
- **Space:** `O(n^2)` for the table; keeping only two rows reduces it to `O(n)`.

## Edge cases

- `n = 1`: six values, each `1/6`.
- `n = 11`: 61 sums, from 11 to 66.
- Floating point: results are doubles, and their sum is 1 only up to rounding, so tests need a tolerance.
- Output length is `5n+1` - a frequent off-by-one in the bounds.
- Counts stay below `6^11 = 362,797,056`, which fits in 32 bits, but use 64-bit or floating point for the divisor to be safe.
