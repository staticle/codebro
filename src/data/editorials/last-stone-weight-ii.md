We have up to 30 stones of weight at most 100, and each smash of two stones `x <= y` replaces them with `y - x` (or nothing when equal). We want the smallest possible weight of the final stone. The naive trap is simulating every smash order - exponential - or reusing the greedy "always smash the two heaviest" from Last Stone Weight I, which produces *a* final weight but not necessarily the *smallest* one. The small bound on the total weight (at most 3000) is the hint that this is really a subset-sum problem.

## The key observation

At every moment each stone is a signed sum of a subset of the original stones: initially trivial, and smashing `x` and `y` replaces them by `y - x`, which flips the signs of `x`'s subset and merges it with `y`'s. So any final weight is $|\sum \epsilon_i w_i|$ for some choice of signs $\epsilon_i \in \{-1, +1\}$.

Conversely, the minimum over sign choices is achievable. Split the stones by sign into groups of sums $P$ and $M$. If both groups are nonempty, smash one stone from each - the result can be given the sign that keeps the signed total $P - M$ unchanged. Repeat. If one group ever empties while stones remain, the remaining signed total $T$ equals the sum of the remaining stones, and flipping any one of them gives $|T - 2w| < T$, contradicting minimality. So a minimum assignment reduces to exactly one stone.

Minimizing $|\sum \epsilon_i w_i|$ means splitting the total $S$ into two parts as equal as possible: if a subset sums to $p$, the result is $S - 2p$. We only need the largest achievable $p \le \lfloor S/2 \rfloor$ - any subset above that has a complement below it with the same difference.

## Approach

This is 0/1 knapsack with capacity $\lfloor S/2 \rfloor$: let `dp[i][j]` be the largest total weight not exceeding `j` using a subset of the first `i` stones.

```text
S = sum(stones)
cap = S // 2
dp = (m + 1) x (cap + 1) table of zeros
for i in 1 .. m:
    for j in 0 .. cap:
        dp[i][j] = dp[i-1][j]                      # skip stone i-1
        if stones[i-1] <= j:
            dp[i][j] = max(dp[i][j], dp[i-1][j - stones[i-1]] + stones[i-1])
return S - 2 * dp[m][cap]
```

The table entry is exact by the usual knapsack induction: an optimal subset of the first `i` stones either omits stone `i-1` or includes it, leaving capacity `j - stones[i-1]` for the rest. So `dp[m][cap]` is the best subset sum at most half of the total, and `S - 2 * dp[m][cap]` is the minimum partition difference - the answer.

## Complexity

- **Time:** `O(m * S)` - at most $30 \times 1501$ cell updates, since `cap <= 1500`.
- **Space:** `O(m * S)` for the full table as written; a rolling array would reduce it to `O(S)`.

## Edge cases

- One stone: `cap < stones[0]`, the subset is empty, and the answer is the stone's weight.
- Two equal stones: the partition is perfect and the answer is 0.
- Odd total: the answer is odd and at least 1.
- Two stones: the answer is `|a - b|`.
- A stone heavier than `cap` is simply never taken by the knapsack.
- All stones equal with an even count: the answer is 0; with an odd count it is the stone weight.
