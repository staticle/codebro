Mario enters a two-lane freeway anywhere on lane 1, drives at least one mile, and exits whenever he likes, switching lanes at most twice. Each mile in a lane adds or subtracts coins, values can be as low as $-10^9$, and the road can be $10^5$ miles long. The naive traps are running Kadane's algorithm separately per lane (which ignores the coupling created by switches) and initializing the answer to 0 (wrong when every mile is negative, since at least one mile is mandatory).

## The key observation

What matters for the future is only: the current mile, the current lane, and how many switches remain. That is $n \times 2 \times 3$ states, so memoized search over exactly that state solves the problem, and each state tries all legal moves - stay, switch now, or switch after this mile.

## Approach

- `dfs(i, lane, left)` is the best number of coins from mile `i` onward, currently in `lane`, with `left` switches remaining.
- `x`, the value of the current lane at mile `i`, is collected on entering the mile.
- Staying: `max(x, x + dfs(i + 1, lane, left))` - exit after this mile, or continue.
- With a switch left: `x + dfs(i + 1, lane ^ 1, left - 1)` (drive this mile, switch for the next) and `dfs(i, lane ^ 1, left - 1)` (switch immediately, then decide at the same mile).
- The answer is the maximum over all starts `i` of `dfs(i, 0, 2)`: entry is always on lane 1, and trying every `i` models entering anywhere.

```text
dfs(i, lane, left):
    if i == n: return 0
    x = lane == 0 ? lane1[i] : lane2[i]
    best = max(x, x + dfs(i + 1, lane, left))
    if left > 0:
        best = max(best, x + dfs(i + 1, lane ^ 1, left - 1))
        best = max(best, dfs(i, lane ^ 1, left - 1))
    return best

answer = -infinity
for i in 0 .. n - 1:
    answer = max(answer, dfs(i, 0, 2))
return answer
```

The proof is by induction on `(n - i, left)`: every recursive call either advances a mile or reduces `left`, so the recursion terminates, and the memo key determines the subproblem exactly. Any valid drive decomposes into these moves - driving a mile, switching before one, switching after one - and conversely every path built from the recurrence is a valid drive of at least one mile, because taking `x` alone is always an option. The outer maximum covers every entry point, so the result is the overall optimum.

## Complexity

- **Time:** $O(n)$ - $2 \cdot 3 \cdot n$ states with $O(1)$ transitions each.
- **Space:** $O(n)$ for the memo table, plus $O(n)$ recursion depth; the same recurrence can be evaluated bottom-up to avoid the deep stack.

## Edge cases

- A single mile: the answer is `max(lane1[0], lane2[0])`, since Mario may switch immediately - `[-10], [-2]` gives `-2`.
- All values negative: the answer is the best short run, never 0; the outer maximum starts at $-\infty$.
- Switching on entry or just before exit: both are the same-mile transition.
- Two switches may return to lane 1, as in the first example.
- Sums of $10^5$ values of magnitude $10^9$ reach $10^{14}$, so use 64-bit arithmetic.
