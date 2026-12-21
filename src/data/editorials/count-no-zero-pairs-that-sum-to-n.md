Count ordered pairs $(a, b)$ of positive integers that contain no digit `0` and satisfy $a + b = n$, with $n$ up to $10^{15}$. The size of $n$ is the whole problem: enumerating $a$ from $1$ to $n - 1$ and testing both halves for a zero digit is roughly $10^{15}$ checks. The second trap is the addition itself — carries link positions, and digits must avoid `0` wherever a number writes, so the no-zero test cannot be decided per number independently of the sum. The reference solution threads the two together with a digit DP over the addition.

## The key observation

Addition can be checked column by column from the least significant digit, carrying only $0$ or $1$ forward. If $a$ and $b$ are built one digit at a time in parallel, a number still being written may only emit digits $1$ through $9$; a number whose representation has ended emits `0` forever after. Each number therefore needs one bit of state: alive or retired.

## Approach

Process the digits of $n$ from least significant, appending one extra `0` position to absorb the final carry. Keep `dp[carry][aliveA][aliveB]`, the number of ways to fill the positions so far. At each position, an alive number offers digits $1..9$ (staying alive) plus — only above the ones place — `0` (retire); a retired number offers only `0`. A transition is allowed when `da + db + carry` matches the target digit mod 10 and moves to the new carry. The answer is `dp[0][0][0]`: no carry, both numbers finished.

```text
digits = digits of n, least significant first, plus one extra 0 for the final carry
dp[carry][aliveA][aliveB] = 0 everywhere; dp[0][1][1] = 1
for pos in 0 .. len(digits) - 1:
    ndp = all zeros
    for carry in {0,1}, aliveA in {0,1}, aliveB in {0,1}:
        if dp[carry][aliveA][aliveB] == 0: continue
        A-choices = digits 1..9 (stay alive), plus digit 0 (retire) if pos > 0
        B-choices = same shape
        for (da, na) in A-choices, (db, nb) in B-choices:
            s = da + db + carry
            if s % 10 == digits[pos]:
                ndp[s / 10][na][nb] += dp[carry][aliveA][aliveB]
    dp = ndp
return dp[0][0][0]
```

Correctness rests on a bijection. Any pair of no-zero numbers summing to $n$ writes itself into the column layout exactly as one DP path: while alive, a number contributes a nonzero digit; once retired, all higher positions are `0`. Conversely, every path ending in state (carry $0$, both retired) reads off two positive numbers with no zero digit whose column sums reproduce $n$ digit by digit — the extra position forces the last carry to vanish. Retirement at position $0$ is disallowed and both start alive, so neither is empty; a number still alive at the extra position cannot match target `0` and end with carry $0$. Pairs are ordered because $A$ and $B$ are distinct dimensions.

## Complexity

- **Time:** $O(D)$ for $D \approx 16$ digits — each position runs a constant number of transitions.
- **Space:** $O(1)$ — eight DP states, two layers.

## Edge cases

- $n = 2$ gives $1$: only $(1, 1)$; $n = 3$ gives $2$, the ordered pairs $(1, 2)$ and $(2, 1)$.
- $n = 11$ gives $8$: the ordered pairs from $\{2,9\}, \{3,8\}, \{4,7\}, \{5,6\}$; $(1, 10)$ is out because $10$ contains a zero.
- The ones digit of a no-zero number can never be `0`: retiring is only offered at positions above $0$.
- Carries such as $9 + 1 = 10$ are handled by the carry dimension and the extra trailing position.
- Both numbers must retire before the DP ends; `dp[0][0][0]` enforces this.