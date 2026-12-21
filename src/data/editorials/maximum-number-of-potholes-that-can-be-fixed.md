Each repair fixes `n` consecutive potholes within one run for cost `n + 1`, and we want the most potholes fixed within `budget`. Runs of `x` are independent because an operation cannot span a `.`. The naive traps are processing runs in input order, or assuming short runs are "cheap" - the overhead is one unit per operation, so what matters is potholes per operation, and longer repairs are strictly more efficient: `t / (t + 1)` grows with `t`.

## The key observation

Inside one maximal run of length `k`, an optimal solution makes at most one repair: two repairs of sizes `a` and `b` cost `a + b + 2`, while merging them into one costs `a + b + 1` and fixes at least as many potholes. So each run gets either one repair of some size `t <= k` or none, costing `t + 1`. Therefore budget should go to the largest available runs first.

## Approach

- Append a sentinel `.` and scan, counting runs: `cnt[k]` = number of maximal runs of exactly `k` potholes.
- Process `k` from the largest run length down to `1`:
  - Fix `t = min(budget / (k + 1), cnt[k])` whole runs: `ans += t * k`, `budget -= t * (k + 1)`.
  - Each unfixed run of length `k` can still yield a repair of `k - 1` potholes, so add `cnt[k] - t` to `cnt[k - 1]`.
  - Stop when the budget hits 0.

```text
road += "."
cnt[k] = number of maximal runs of k potholes
ans = 0
for k from len(road) - 1 down to 1:
    t = min(budget / (k + 1), cnt[k])
    ans += t * k
    budget -= t * (k + 1)
    if budget == 0: break
    cnt[k - 1] += cnt[k] - t
return ans
```

The loop processes repairs in decreasing size. A repair of size `k` costs `k + 1`; with the same budget any smaller repair yields at most `k` potholes, so taking a size-`k` repair whenever affordable is never worse - an exchange argument shows any solution can be reordered to fix runs in decreasing length. A run of length `k` that is not fully fixed is equivalent, for one repair, to a run of length `k - 1` (fix `k - 1` consecutive potholes for cost `k`), which is why leftovers propagate down one level.

## Complexity

- **Time:** `O(n + L)` where `L` is the longest run - the scan plus one pass over run lengths.
- **Space:** `O(n)` for the `cnt` array.

## Edge cases

- No potholes: answer `0`.
- `budget = 1`: no repair is affordable (the cheapest costs 2).
- `"..xxxxx"` with budget 4: the run of 5 shrinks through the levels until 3 potholes cost 4 - answer 3.
- Many short runs competing with one long run: the descending pass takes the long one first.
- Runs are independent, so splitting at `.` needs no extra logic.
