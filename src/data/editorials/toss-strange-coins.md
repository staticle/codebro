We toss `n` independent coins, where coin `i` shows heads with probability `prob[i]`, and want the probability of exactly `target` heads. Enumerating all $2^n$ outcomes is the naive trap, and `n` can be 1000. The constraint that makes this tractable is independence: the distribution over the number of heads can be built one coin at a time.

## Approach

- Let `f[i][j]` be the probability that exactly `j` of the first `i` coins are heads.
- Base case: `f[0][0] = 1`, since zero coins give zero heads with certainty; every other `f[0][j]` is `0`.
- For coin `i` with heads probability `p`, condition on its outcome. It is tails with probability `1 - p`, leaving `j` heads among the first `i - 1` coins; or heads with probability `p`, leaving `j - 1`. Independence makes the conditional probabilities multiply:
  `f[i][j] = (1 - p) * f[i - 1][j] + p * f[i - 1][j - 1]`.
- The second term is skipped when `j == 0`.
- Only `j <= min(i, target)` matters: `j` cannot exceed `i`, and we never need more than `target` heads. Return `f[n][target]`.

```text
f = (n + 1) x (target + 1) table of zeros
f[0][0] = 1
for i, p in enumerate(prob, 1):
    for j in 0 .. min(i, target):
        f[i][j] = (1 - p) * f[i - 1][j]
        if j > 0:
            f[i][j] += p * f[i - 1][j - 1]
return f[n][target]
```

By induction on `i`, `f[i][j]` is exactly the probability of `j` heads among the first `i` coins. The base case is certain. In the step, the events "coin `i` is tails" and "coin `i` is heads" are disjoint and exhaustive, their probabilities are `1 - p` and `p`, and the first `i - 1` coins remain independent of coin `i`, so the law of total probability gives the recurrence. After all `n` coins, `f[n][target]` is the desired probability; truncating at `target` is safe because no state with more heads can ever contribute back to a smaller count.

## Complexity

- **Time:** `O(n * target)` - one constant-time transition per state.
- **Space:** `O(n * target)` for the table as written; a rolling array over `i` would reduce it to `O(target)`.

## Edge cases

- `target = 0`: the probability all coins are tails, the product of `1 - p`.
- `target = n`: the probability all coins are heads, the product of `p`.
- `p = 0` or `p = 1`: deterministic coins, and the recurrence handles them without special cases.
- `target > n`: impossible, probability `0` (excluded by the constraints).
- `n = 1`: returns `prob[0]` for `target = 1` and `1 - prob[0]` for `target = 0`.
- Very small probabilities: doubles handle them, and answers are accepted within `1e-5`.
