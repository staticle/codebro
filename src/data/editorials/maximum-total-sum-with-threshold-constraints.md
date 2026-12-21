At each step you may take one unused index `i` with `threshold[i] <= step`; `step` starts at 1 and increments once per take, and the process ends when nothing is eligible. Maximize the sum of the taken `nums[i]`. With $n \le 10^5$, re-scanning the whole array for the best eligible index at every step is $O(n^2)$.

## The key observation

Eligibility only grows: an index becomes available at step `threshold[i]` and stays available forever after. Since exactly one value is added per step and nothing is ever lost by taking a value now, taking the maximum currently-eligible value at every step is optimal - any optimal play can be adjusted to do the same without lowering the sum. The problem reduces to repeatedly popping the max of the eligible set.

## Approach

Sort the indices by threshold once. Then walk steps forward with a pointer into that order: before handling step `t`, push every index whose threshold is $\le t$ into a max-heap; if the heap is empty the process ends; otherwise pop the maximum, add it to the answer, and increment the step.

```text
idx = indices sorted by threshold ascending
heap = max-heap
ans = 0
i = 0
step = 1
loop:
    while i < n and threshold[idx[i]] <= step:
        push -nums[idx[i]] onto heap
        i += 1
    if heap empty: break
    ans += pop max from heap
    step += 1
return ans
```

The pointer guarantees the heap holds exactly the eligible set for the current step: values whose thresholds are $\le$ `step`, minus those already taken, because thresholds are consumed in sorted order and each value is popped at most once. Optimality is an exchange argument: let greedy take the eligible maximum $M$ at the first step $t$ where it differs from an optimal play $O$, which takes $v$ there. Both $M$ and $v$ are eligible at $t$, and $O$ uses $v$ at some step $t' \ge t$ where $v$ is eligible; swapping the two picks keeps both eligible ($M$'s threshold is $\le t \le t'$) and leaves the sum unchanged. So an optimal solution agreeing with greedy exists at every step, by induction. The loop stops exactly when the spec's process ends: no new eligibility and nothing available to take.

## Complexity

- **Time:** $O(n \log n)$ - one sort plus at most $n$ heap operations.
- **Space:** $O(n)$ for the index order and the heap.

## Edge cases

- No index has threshold 1: the first heap check is empty and the answer is 0.
- Duplicate values in `nums`: each index is still taken at most once.
- The sum reaches $n \cdot 10^9 = 10^{14}$: a 64-bit accumulator is required (Java `long`, Python's arbitrary precision).
- Thresholds are bounded by $n$, so every index eventually becomes eligible if the process runs long enough.