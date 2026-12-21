Assign every job to exactly one of $k$ workers and minimize the maximum working time. With $n \le 12$ jobs but times up to $10^7$, the naive trap is binary searching the makespan and checking feasibility greedily: list scheduling is only a heuristic, so it can declare a time infeasible when a valid packing exists. The other trap is enumerating all $k^n$ assignments with no pruning, which is wasteful even for $n = 12$.

## The key observation

The small bound is on $n$, not on the job times, so exhaustive search over assignments is the intended shape. Two prunes turn it into a fast exact search: never continue a branch whose current maximum load is already at least the best answer found, and never try a second empty worker, because empty workers are interchangeable.

## Approach

- Sort `jobs` in descending order. Placing the biggest jobs first makes loads grow quickly, so the bound prune fires early.
- Keep `cnt[j]`, the current load of worker $j$, and `ans`, the best maximum load seen at a complete assignment (initially infinity).
- `dfs(i)` assigns job $i$:
- If $i$ equals the number of jobs, update `ans = min(ans, max(cnt))` and return.
- For each worker $j$, skip it if `cnt[j] + jobs[i] >= ans`: the load would already reach the best answer and loads only grow, so this branch cannot improve.
- Otherwise add the job, recurse, then undo.
- After undoing, if `cnt[j] == 0`, break. This worker was empty before the placement, and every other empty worker would produce the same multiset of loads.

```text
sort jobs descending
cnt = [0] * k
ans = infinity

dfs(i):
    if i == len(jobs):
        ans = min(ans, max(cnt))
        return
    for j in 0 .. k-1:
        if cnt[j] + jobs[i] >= ans:
            continue
        cnt[j] += jobs[i]
        dfs(i + 1)
        cnt[j] -= jobs[i]
        if cnt[j] == 0:
            break

dfs(0)
return ans
```

The search enumerates every assignment of jobs to workers, so it certainly visits an optimal one unless a prune removes it. The bound prune only discards partial assignments whose maximum load already equals or exceeds `ans`; since adding more jobs never lowers any load, their completed maximum cannot be smaller than `ans`, so discarding them cannot lose the optimum. The empty-worker prune only discards assignments that are permutations of worker labels of an assignment already explored: after a job was tried on an empty worker and undone, trying it on another empty worker yields the same load multiset. Sorted order changes only the order of exploration, not the set of assignments. Hence `ans` ends as the minimum possible maximum working time.

## Complexity

- **Time:** $O(k^n)$ in the worst case, since each job is assigned to one of $k$ workers; the two prunes make the practical running time far smaller.
- **Space:** $O(n)$ recursion depth plus $O(k)$ for the loads.

## Edge cases

- $k = 1$: the answer is the sum of all jobs.
- $k = n$: each worker takes one job, the answer is the largest job.
- All jobs equal: every assignment has the same maximum, and the first leaf sets the answer.
- One job much larger than the rest: it dominates, the remaining jobs fill other workers.
- Jobs given in ascending order: sorting descending still gives the same search space, just better pruning.
- `ans` starts at infinity, so the first complete assignment is always accepted and becomes the initial bound.
