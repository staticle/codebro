A single ship must deliver an ordered queue of boxes. Each batch it loads is limited by `maxBoxes` and `maxWeight`, and it visits ports in the order of the boxes, then returns to storage. The cost of a batch is one trip per port run plus the return trip, so a batch whose boxes span port sequence $p_1, p_2, \dots, p_m$ costs $1 + (\text{number of } p_t \ne p_{t+1}) + 1$ trips. The naive trap is greedy loading: filling the ship as much as possible can merge a batch across a port boundary and lose to a smaller, cleaner batch, so the reference solves it as prefix DP.

## The key observation

Any delivery plan is a partition of the queue into consecutive batches, since the ship always loads a prefix of the remaining boxes. For a batch covering boxes $j$ through $i-1$, the trip count depends only on the interval: 2 for the outbound start and the final return, plus one for every adjacent pair inside the batch whose ports differ. With prefix sums of weights `ws` and of the indicator $c_t = [\text{port}_t \ne \text{port}_{t+1}]$ as `cs`, the batch cost is `cs[i-1] - cs[j] + 2` and it is feasible when `ws[i] - ws[j] <= maxWeight` and `i - j <= maxBoxes`.

## Approach

Let `f[i]` be the minimum trips to deliver the first `i` boxes. `f[0] = 0`, and for each `i` scan every possible start `j` of the last batch inside the window `[max(0, i - maxBoxes), i)`; relax `f[i]` with `f[j] + cs[i-1] - cs[j] + 2` when the weight fits.

```text
ws = prefix sums of box weights, ws[0] = 0
c[t] = 1 if port[t] != port[t+1] else 0, for t in 0..n-2
cs = prefix sums of c, cs[0] = 0
f = [infinity] * (n + 1), f[0] = 0
for i in 1..n:
    for j in max(0, i - maxBoxes)..i-1:
        if ws[i] - ws[j] <= maxWeight:
            f[i] = min(f[i], f[j] + cs[i-1] - cs[j] + 2)
return f[n]
```

`portsCount` never enters the computation: only whether consecutive ports match matters.

## Correctness

The invariant is that `f[i]` is the minimum trips for the first `i` boxes over all valid batchings. Every plan for `i` boxes ends with a final batch `j..i-1` that respects both capacities, preceded by an optimal plan for `j` boxes, so its cost is at least the relaxed value; conversely every relaxed transition describes a realizable plan by concatenating a plan for `j` with that batch. Minimizing over feasible `j` therefore equals the true optimum, and induction from `f[0] = 0` gives `f[n]`.

## Complexity

- **Time:** $O(n \cdot \texttt{maxBoxes})$ - the outer loop runs $n$ times and each inner scan examines at most `maxBoxes` starts; with $n, \texttt{maxBoxes} \le 10^5$ this is quadratic in the worst case, which is what the reference implements.
- **Space:** $O(n)$ for the weight prefix, port-change prefix and DP array.

## Edge cases

- One box: the batch costs 2 trips (out and back).
- All boxes share a port: one outbound trip per batch plus the return, so `f[i] = f[j] + 2`.
- A batch exactly at `maxWeight` or `maxBoxes` is allowed (limits are inclusive).
- Boxes heavier than the remaining capacity are skipped by the weight check, so the scan simply ignores them.
- The final batch still pays the return trip, because the ship must end at storage; that is why every transition adds 2.
- Consecutive equal ports inside a batch add no trip, which the prefix-difference formula captures.
