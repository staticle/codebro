Assign `n` jobs to `n` workers, one job each. A worker with capacity `w` finishes a job of size `j` in `ceil(j / w)` days, and all jobs run in parallel, so the finish time is the maximum over pairs. With `n` up to 10^5, trying assignments is `n!`; the important fact is that the pairing that minimizes the worst ratio is the one that matches sorted order to sorted order. The trap is to pair each job with the smallest worker that can do it "fast enough" - that is a feasibility question in disguise, and the direct greedy exchange argument settles the optimization without any binary search.

## Approach

- Sort `jobs` and `workers` ascending.
- Pair the `i`-th smallest job with the `i`-th smallest worker.
- The answer is the maximum of `ceil(jobs[i] / workers[i])`, computed as `(jobs[i] + workers[i] - 1) // workers[i]` to stay in integers.

```text
sort(jobs)
sort(workers)
ans = 0
for i in 0..n-1:
    ans = max(ans, (jobs[i] + workers[i] - 1) // workers[i])
return ans
```

Why sorted pairing is optimal: take any assignment containing an inversion - a smaller job `a` paired with a larger worker `v`, and a larger job `b >= a` paired with a smaller worker `w <= v`. Its makespan is at least `ceil(b / w)`, because `b` is the largest of the two jobs and `w` the smallest of the two workers. After swapping, the pairs are `(a, w)` and `(b, v)`, and both `ceil(a / w) <= ceil(b / w)` and `ceil(b / v) <= ceil(b / w)` (since `v >= w`), so neither new pair exceeds the old makespan; all other pairs are unchanged. Repeatedly removing inversions transforms any assignment into the sorted pairing without increasing the finish time, so the sorted pairing is at least as good as every assignment.

## Complexity

- **Time:** `O(n log n)` - dominated by the two sorts; the final scan is linear.
- **Space:** `O(1)` beyond the input (or the sort's own temporary storage).

## Edge cases

- `n = 1`: the answer is the single ceiling.
- A job exactly divisible by its worker: the ceiling is exact, and the `(a + b - 1) // b` formula handles it correctly.
- A worker larger than its job: that pair finishes in one day.
- All values equal: every pair takes one day.
- Equal jobs or equal workers: the exchange argument only uses `<=`, so ties cause no trouble.
- Integer ceil avoids floating-point rounding at large values.
