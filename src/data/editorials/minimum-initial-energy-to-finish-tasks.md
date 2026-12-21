Each task needs at least `minimum` energy to start and consumes `actual` energy; you may order the tasks freely and want the smallest initial energy that lets you finish them all. The naive traps are sorting by `minimum` descending (a task that is cheap to do can be expensive to start) or by `actual` descending (the opposite mistake), and binary searching the answer when the structure gives it directly. The decisive quantity is the gap between what a task demands up front and what it costs.

## The key observation

For a fixed order, the energy before task $j$ is $E - \sum_{i<j} a_i$, so the order is feasible from initial energy $E$ exactly when $E \ge m_j + \sum_{i<j} a_i$ for every $j$ - the worst prefix requirement. Consider two adjacent tasks $X = (a_1, m_1)$ and $Y = (a_2, m_2)$. Order $XY$ requires $\max(m_1, m_2 + a_1)$; order $YX$ requires $\max(m_2, m_1 + a_2)$. If $a_1 - m_1 \le a_2 - m_2$, then $m_2 + a_1 \le m_1 + a_2$, so $XY$ needs no more than $YX$. Swapping any inverted adjacent pair never increases the requirement, so sorting by $a - m$ ascending is optimal.

## Approach

1. Sort the tasks by `actual - minimum` ascending.
2. Keep `cur`, the energy available under the current budget, and `ans`, the initial energy granted so far - both start at 0.
3. For each task `[a, m]`: if `cur < m`, grant `m - cur` more (`ans += m - cur`, `cur = m`).
4. Spend the task: `cur -= a`.
5. Return `ans`.

```text
sort tasks by actual - minimum ascending
ans = cur = 0
for a, m in tasks:
    if cur < m:
        ans += m - cur
        cur = m
    cur -= a
return ans
```

The invariant is $cur = ans - (\text{sum of actuals already paid})$, and $ans$ is the smallest initial energy that finishes the processed prefix in this order. When $cur < m$, no budget smaller than $ans + (m - cur)$ can even start the current task, and raising it to exactly $m$ is sufficient; when $cur \ge m$ the task is already affordable and granting more would be wasteful. After the last task every requirement has been met, so $ans$ is feasible, and each grant was forced, so no smaller initial energy works for this order. The exchange argument shows the sorted order is no worse than any other, hence $ans$ is globally minimal.

## Complexity

- **Time:** $O(n \log n)$ for the sort, then $O(n)$ for the pass.
- **Space:** $O(1)$ extra beyond the sort's own storage.

## Edge cases

- One task: the answer is its `minimum`.
- `actual == minimum`: difference 0, these sit in the middle; the algorithm grants exactly `minimum` when needed.
- A run of tasks with large deficits: each deficit can add to `ans` before its task is done.
- Energy after a task never goes negative here because `actual <= minimum` and `cur >= minimum` before spending.
- Tasks with the most negative difference (expensive to start, cheap to do) sort first, which is exactly where they belong.
