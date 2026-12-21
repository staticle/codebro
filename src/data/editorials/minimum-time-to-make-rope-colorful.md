Balloons of the same color sitting next to each other are the only violations, and removing one takes its own `neededTime`. We want the cheapest set of removals that leaves no two adjacent balloons equal. Each maximal run of equal colors must end up with at most one balloon, but the trap is to think removing a balloon can merge two runs: after a removal, only balloons of different colors can become adjacent, precisely because the runs were maximal.

## Approach

- Walk `colors` in maximal runs of equal characters, `i` to `j - 1`.
- For each run, sum `neededTime` over it and track the maximum.
- If the run has more than one balloon, add `sum - max` to the answer: keep the most expensive balloon and pay to remove the rest.
- Single-balloon runs add nothing.
- Return the accumulated total.

```text
ans = 0
i = 0
while i < n:
    j = i
    total = mx = 0
    while j < n and colors[j] == colors[i]:
        total += neededTime[j]
        mx = max(mx, neededTime[j])
        j += 1
    if j - i > 1:
        ans += total - mx
    i = j
return ans
```

In any colorful final rope, each original run contributes at most one balloon - two survivors from one run would be adjacent and equal. So the cost for a run is at least the sum of its times minus the one kept balloon, and that lower bound is smallest when the kept balloon is the most expensive: `sum - max`. Keeping the maximum in every run attains the bound, and runs are independent because neighboring runs have different colors, so each survivor is still adjacent only to different colors. Hence the total is both a lower bound and achievable, which makes it optimal. Counting adjacent equal pairs instead would overcount: a run of three equal balloons has two bad pairs but only needs one removal.

## Complexity

- **Time:** `O(n)` - each balloon is visited once by the run scan.
- **Space:** `O(1)` - only the running sum, maximum and answer.

## Edge cases

- Already colorful (every run has length 1): 0.
- All balloons the same color: `total - max`.
- `n = 1`: one run of length 1, answer 0.
- Ties in `neededTime`: keeping any of the tied maxima gives the same total.
- Many short runs interleaved with long ones: each run is handled independently.
- `neededTime` up to $10^4$ and $n$ up to $10^5$: the answer reaches $10^9$, still within 32-bit range, but use a wide accumulator to be safe.
