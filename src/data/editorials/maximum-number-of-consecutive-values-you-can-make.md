Given up to $4 \cdot 10^4$ coins, count how many consecutive values starting at $0$ can be formed as subset sums. The naive answer enumerates subset sums ($2^n$ subsets). The reference solution instead sorts the coins and tracks a single number: the smallest value that has not been guaranteed yet.

## Approach

Let `reach` be the smallest value that cannot necessarily be made, starting at `1` because only the empty subset, value $0$, is guaranteed initially. Process the coins in sorted order:

1. If the next coin $v$ is larger than `reach`, stop. Every remaining coin is at least $v$, so any subset that uses one of them sums to at least $v >$ `reach`; subsets of the already processed coins can only reach `reach - 1` by the invariant. Nothing can ever make `reach`.
2. Otherwise $v \le$ `reach`, and the makeable range $[0, reach-1]$ can be shifted by $v$ to $[v, v+reach-1]$. The two ranges overlap or touch, so their union $[0, reach+v-1]$ is makeable: every value in it is either an old value or an old value plus this coin.

After the loop, `reach` is both the number of consecutive values $0, 1, \dots, reach-1$ that are makeable and the first gap.

```text
reach = 1
for v in sorted(coins):
    if v > reach:
        break
    reach += v
return reach
```

For correctness, note the stronger invariant: after processing a prefix of the sorted coins, the set of subset sums of that prefix is exactly $[0, reach-1]$. It holds for the empty prefix, whose only sum is $0 < 1$. Adding $v \le reach$ makes the union above cover $[0, reach+v-1]$, and any subset sum is either an old one ($< reach$) or $v$ plus an old one ($< v + reach$), so no sum escapes the new interval and the invariant is restored. If the loop breaks at $v > reach$, every remaining coin is larger than `reach`, so `reach` can never be made and the answer is exactly `reach`; if nothing breaks, all values below `reach` are makeable and the answer is again `reach`.

## Complexity

- **Time:** $O(n \log n)$ - dominated by sorting; the scan is linear.
- **Space:** $O(1)$ extra beyond the sort.

## Edge cases

- Smallest coin greater than `1`, e.g. `[2]`: `reach` stays `1`, answer `1` - only $0$.
- All coins `1`: every value up to $n$ is makeable, answer $n+1$.
- Duplicate coins: each copy still satisfies $v \le reach$ and extends the range.
- A single coin `1`: answer `2`.
- A huge coin after small ones: breaks the loop early and is ignored, which is correct because it overshoots the gap.
