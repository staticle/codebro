We have $n$ seeds; seed $i$ needs `plantTime[i]` days of planting work and `growTime[i]` days of growth before it blooms. Only one seed can be planted per day, planting days of a seed need not be consecutive, and all seeds must bloom. The naive trap is to sort by planting time (shortest first) - that ignores growth, which is the real bottleneck: a seed with a huge grow time should be planted early so its growth overlaps with everyone else's planting. Trying all orders is out of the question at $n \le 10^5$.

## The key observation

If seed $a$ is planted immediately before seed $b$, swapping them to plant $b$ first never makes the finish time worse when $growTime[b] \ge growTime[a]$. Intuitively, the seed planted last can only start growing after all planting is done, so the longest growth should be started earliest. Repeatedly exchanging adjacent out-of-order pairs yields: plant in decreasing order of grow time.

## Approach

Sort the seeds by `growTime` descending. Walk them in that order, accumulating planting days in `t`; after planting the current seed, its bloom day is `t + growTime`, and the answer is the maximum over all seeds.

```text
order = indices sorted by growTime descending
t = 0
ans = 0
for i in order:
    t += plantTime[i]
    ans = max(ans, t + growTime[i])
return ans
```

The invariant is that `t` is the total planting work completed after finishing the $i$-th seed in the chosen order - and because planting is serial and back-to-back, that is exactly the day its growth starts. So `t + growTime[i]` is its bloom day, and the maximum over all seeds is the day the last flower blooms. For optimality, consider any adjacent pair $a$ then $b$ with $growTime[a] < growTime[b]$, and let $T$ be the planting time before them. Planting $a$ first gives $\max(T + p_a + g_a,\ T + p_a + p_b + g_b)$; planting $b$ first gives $\max(T + p_b + g_b,\ T + p_a + p_b + g_a)$. Both terms of the second expression are at most $T + p_a + p_b + g_b$, which appears in the first, so $b$ first is no worse. Repeating the swap sorts by grow time without increasing the finish, so descending grow time is optimal.

## Complexity

- **Time:** $O(n \log n)$ for the sort, then $O(n)$ for the sweep.
- **Space:** $O(n)$ for the sorted index array.

## Edge cases

- One seed: the answer is `plantTime[0] + growTime[0]`.
- Equal grow times: any order among them is optimal.
- All plant times 1: the answer is $n$ plus the largest grow time.
- A huge grow time on an early seed: it dominates the answer, as intended.
- No idle days are ever useful: delaying planting only delays every remaining seed.
