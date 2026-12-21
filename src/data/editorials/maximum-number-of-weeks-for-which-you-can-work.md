There are `n` projects with `milestones[i]` milestones each. Every week you finish exactly one milestone, and you may never take two from the same project in consecutive weeks. You stop when no legal move remains, and you may leave milestones unfinished. Return the maximum number of weeks. With values up to $10^9$ and $n$ up to $10^5$ the naive trap is to simulate a schedule week by week - the answer has a closed form.

## The key observation

Let $M$ be the largest pile and $R$ the sum of all the others. Milestones of the largest project cannot touch each other, so every pair of them needs a milestone from another project in between. If $M > R + 1$ there are not enough separators: at most $R + 1$ milestones of the largest project can be used, alternating with all $R$ others, for $2R + 1$ weeks. If $M \le R + 1$, the piles are balanced enough to interleave completely and all $S = M + R$ milestones can be finished.

## Approach

Compute the maximum, the total, and the rest, then branch on whether the largest pile dominates.

```text
mx = max(milestones)
total = sum(milestones)
rest = total - mx
if mx > rest + 1:
    return 2 * rest + 1
return total
```

The two branches are exactly $\min(S, 2R+1)$: when $M > R+1$ we have $2R+1 < S$, and otherwise $S \le 2R+1$.

For the upper bound, consider any legal schedule of $W$ weeks and let $m$ be how many milestones it takes from the largest project. The other $W - m$ milestones must separate the $m$ chosen ones, so $m \le (W - m) + 1$, giving $W \le 2(W-m)+1 \le 2R+1$; trivially $W \le S$ as well. For the lower bound, if $M \le R+1$ a complete schedule exists: repeatedly take a milestone from a largest remaining pile different from the previous project. Such a pile always exists - the greedy can only get stuck when one project holds more than half of the remaining milestones, which the condition rules out. If $M > R+1$, alternate the largest project with every other milestone, which uses $R+1$ of it and lasts $2R+1$ weeks. Both bounds meet the formula.

## Complexity

- **Time:** $O(n)$ - one pass for the maximum and the sum.
- **Space:** $O(1)$.

## Edge cases

- One project, `[5]`: `rest = 0`, so one week - you cannot take two in a row.
- `[1,1]`: `mx = 1 <= 2`, returns $2$.
- `[3,1]`: `mx = 3 > 2`, returns $3$ (schedule `A B A`).
- `[2,1,1]`: balanced, returns $4$ (`A B A C`).
- Huge piles: the total can reach $10^{14}$, so the accumulation needs 64-bit integers.
