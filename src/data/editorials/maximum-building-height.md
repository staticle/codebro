We place $n$ buildings in a line, the first at height 0, adjacent heights differing by at most 1, and certain buildings capped by `restrictions`. Heights are non-negative integers. Maximize the tallest building. Since $n$ can be $10^9$, we cannot walk the whole line; only the at most $10^5$ restricted positions matter.

The naive traps are simulating every building (too slow) or taking each restriction at face value and computing the peak between neighbours (too optimistic: a cap may be unreachable because a nearby lower cap forces the heights down).

## The key observation

Between two positions $x < y$ with capped heights $h_x$ and $h_y$, a building at $p$ is bounded by both $h_x + (p-x)$ and $h_y + (y-p)$. The best possible peak is where the two bounds meet, $\lfloor (h_x + h_y + (y-x))/2 \rfloor$. But first the caps themselves must be tightened: from adjacent caps, $h_i \le h_{i-1} + (id_i - id_{i-1})$, in both directions.

## Approach

Add the implicit caps `[1, 0]` and, if missing, `[n, n-1]` (the last is an upper bound implied by starting at 0), then sort by position.

1. Forward pass: lower each cap to `min(h_i, h_{i-1} + gap)`.
2. Backward pass: lower each cap to `min(h_i, h_{i+1} + gap)`.
3. For each adjacent pair, compute the peak formula and take the maximum.

```text
r = restrictions + [[1, 0]]
sort r by position
if r.last.id != n: r.append([n, n-1])

for i in 1 .. len(r)-1:
    r[i].h = min(r[i].h, r[i-1].h + r[i].id - r[i-1].id)
for i in len(r)-2 .. 0:
    r[i].h = min(r[i].h, r[i+1].h + r[i+1].id - r[i].id)

ans = 0
for i in 0 .. len(r)-2:
    d = r[i+1].id - r[i].id
    ans = max(ans, (r[i].h + r[i+1].h + d) // 2)
return ans
```

After the forward pass every cap respects the slope from the left; after the backward pass, from the right. The final value at position $i$ is the minimum over all caps $j$ of $h_j + |id_i - id_j|$, so it satisfies the difference constraint with every other cap, not just its neighbours. Between consecutive caps the height stays under both envelopes, and the maximum of the lower envelope is attained at their crossing, equal to the formula (integer floor because heights are integers). A profile achieving it rises at slope 1 from the left cap, peaks, and descends to the right cap, so the bound is attainable; maximizing over segments gives the global answer.

## Complexity

- **Time:** $O(m \log m)$ with $m = restrictions.length \le 10^5$, dominated by sorting; both passes and the peak scan are $O(m)$.
- **Space:** $O(m)$ for the augmented restriction list.

## Edge cases

- No restrictions: the augmented list is `[1,0]`, `[n,n-1]`, giving peak $n-1$.
- A restriction at building $n$: no synthetic cap is added.
- Restrictions that are unreachable given neighbours: the two passes lower them.
- Several restrictions at the same height: the peak formula still applies per segment.
- `n = 2`: the answer is at most 1.
- Heights and gaps up to $10^9$: sums can exceed 32-bit range, so use 64-bit arithmetic.
- Non-negative heights are automatic: caps are non-negative and peaks between them are too.
