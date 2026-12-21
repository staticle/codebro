We assign each worker at most one job and want maximum total profit. Jobs are reusable, which changes the problem completely: there is no matching or scheduling conflict to resolve, and the naive trap of reaching for bipartite matching or min-cost assignment massively overcomplicates it. The other trap is $O(nm)$ scanning of all jobs per worker. With $10^4$ jobs and workers, sorting plus a sweep is the intended path.

## The key observation

A worker with ability `w` can do exactly the jobs whose difficulty is at most `w`, and since the same job can be completed by many workers, workers do not compete. So each worker should independently take the most profitable job they can do. As `w` grows the feasible set only grows, so if workers are processed by increasing ability, the running maximum profit can be maintained with a single pointer over jobs sorted by difficulty.

## Approach

Sort the workers. Sort the `(difficulty, profit)` pairs by difficulty. Sweep workers in ascending order, keeping a pointer into the jobs and `best`, the maximum profit among jobs already admitted. For each worker, advance the pointer over all jobs with difficulty at most the worker's ability, updating `best`, then add `best` to the answer.

```text
sort worker
jobs = sorted pairs (difficulty[i], profit[i]) by difficulty
ans = best = i = 0
for w in worker:
    while i < len(jobs) and jobs[i].difficulty <= w:
        best = max(best, jobs[i].profit)
        i += 1
    ans += best
return ans
```

After the while loop on each worker's turn, `best` is the maximum profit among all jobs with difficulty at most `w`: jobs are admitted in sorted order exactly when they become feasible, and the pointer never moves back. The worker's optimal contribution is `best`, and because jobs are reusable there is no interaction between workers - any collection of individual choices is simultaneously realizable. Therefore the greedy total equals the maximum possible total: each worker is at their own upper bound, so no assignment can beat it.

## Complexity

- **Time:** $O(n \log n + m \log m)$ - sorting jobs and workers, then one linear sweep ($n$ jobs, $m$ workers).
- **Space:** $O(n)$ for the sorted job list beyond the input.

## Edge cases

- No worker can do any job: `best` stays 0, answer 0.
- A worker stronger than every job: takes the global maximum profit.
- Duplicate difficulties with different profits: the running maximum keeps the better one.
- Profit not monotone in difficulty: a harder job paying less never hurts, because `best` only grows.
- Many workers, one job: the profit is multiplied by the number of workers who can do it.
- Single worker and single job: either that profit or 0.
