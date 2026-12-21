Count the integers between `num1` and `num2` (given as strings) whose digit sum lies in `[min_sum, max_sum]`, modulo `10^9 + 7`. `num2` can be `10^22`, so there are far too many candidates to enumerate. The trap is to try to construct the sum range directly, or to forget that the upper bound is a *string*: `num1 - 1` must be computed exactly, without floating point. What matters is that the digit sum of a number is built one digit at a time, so a prefix tree over digits can be counted with dynamic programming.

## Approach

Define `F(N)` as the number of integers in `[0, N]` whose digit sum is in range. The answer is `F(num2) - F(num1 - 1)`.

`F` is a digit DP over the decimal representation of `N`. The state is `(pos, s, tight)`: how many digits are fixed, the digit sum so far, and whether the prefix equals `N`'s prefix (`tight`) or is already smaller. When `pos` reaches the end, the number counts iff `min_sum <= s <= max_sum`. Otherwise the next digit ranges from `0` to `N[pos]` when tight, and from `0` to `9` when not; the next state is tight only if the digit equals the bound and we were already tight.

Leading zeros are harmless: they just represent shorter numbers, and the number `0` has digit sum `0`, below `min_sum >= 1`, so it never counts. Memoize results for states with `tight == false`; the tight states form a single path and are cheap to recompute. The JS reference captures the current bound `num` in a closure, uses a `23 x 220` table, computes `num1 - 1` with `BigInt`, then clears the table; the Python reference uses `@cache` and `cache_clear` for the same effect.

```text
F(N):
    dfs(pos, s, tight):
        if pos == len(N): return 1 if min_sum <= s <= max_sum else 0
        if not tight and memo[pos][s] is known: return memo[pos][s]
        up = digit(N[pos]) if tight else 9
        total = 0
        for d in 0..up:
            total += dfs(pos + 1, s + d, tight and d == up)
        if not tight: memo[pos][s] = total
        return total
    return dfs(0, 0, true)

answer = (F(num2) - F(num1 - 1)) mod (10^9 + 7)
```

Invariant: `dfs(pos, s, tight)` returns the number of ways to fill positions `pos..` with digits such that the final digit sum is in range, given the prefix sum `s`, and - when `tight` - never exceeding `N`. The induction is on the remaining positions: every completion is counted once by the branch on its next digit. Subtracting the two prefix counts leaves exactly the numbers in `[num1, num2]`, and the digit-sum filter is applied at the leaves.

## Complexity

- **Time:** `O(L * S * 10)` per bound, where `L <= 23` is the number of digits and `S <= max_sum <= 400` - a few hundred thousand transitions.
- **Space:** `O(L * S)` for the memo table, plus `O(L)` recursion depth.

## Edge cases

- `num1 = "1"`: `num1 - 1` is `0`, and `0` is not counted because `min_sum >= 1`.
- `max_sum` larger than `9 * L` (or `400` with short bounds): every number under the bound counts.
- `min_sum == max_sum`: only one exact digit sum is accepted.
- The subtraction can be negative before the modulo: add the modulus before taking it (the JS reference does `(a - b + mod) % mod`).
- `num2` with 22 digits: the JS memo table is sized `23 x 220`, enough for `22 * 9 = 198`.
