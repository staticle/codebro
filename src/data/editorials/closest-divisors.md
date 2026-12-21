Given `num` up to $10^9$, look at $num + 1$ and $num + 2$, and return a factor pair $a \cdot b = x$ (for one of those $x$) with the smallest $|a - b|$. The naive trap is trial division from 1 to $x$ for each candidate, which is $10^9$ steps in the worst case. We must exploit the shape of divisor pairs.

## The key observation

Every divisor $i$ of $x$ comes with a partner $x/i$. Sort the pair so $i \le \sqrt{x}$; as $i$ increases toward $\sqrt{x}$, the gap $x/i - i$ strictly decreases (if $i < j \le \sqrt{x}$, then $x/i > x/j$ and $i < j$, so the difference is larger for $i$). Therefore the closest pair is produced by the largest divisor of $x$ that does not exceed $\sqrt{x}$.

## Approach

For each $x$ in $\{num + 1, num + 2\}$:

1. Start at $i = \lfloor\sqrt{x}\rfloor$.
2. Decrement $i$ until $x \bmod i = 0$.
3. The candidate pair is $(i, x/i)$.

Keep the candidate with the smaller difference and return it. The scan visits at most about $\sqrt{x} \approx 31623$ values per candidate.

```text
best = none
for x in [num + 1, num + 2]:
    i = floor(sqrt(x))
    while x mod i != 0:
        i -= 1
    pair = [i, x / i]
    if best is none or abs(pair[0] - pair[1]) < abs(best[0] - best[1]):
        best = pair
return best
```

Each divisor pair of $x$ is reached exactly once by the scan when $i$ is its smaller member, and the scan stops at the largest divisor at most $\sqrt{x}$ - the optimal one by the observation above. Comparing the two optima gives the global optimum, so the returned pair is correct. The problem accepts either order, and the reference returns the smaller factor first.

## Complexity

- **Time:** $O(\sqrt{num})$ - at most roughly $2\sqrt{num+2}$ trial divisions.
- **Space:** $O(1)$.

## Edge cases

- `num = 1`: $2 \to (1,2)$ and $3 \to (1,3)$, so `[1,2]`.
- A perfect square among the candidates, e.g. `num = 8` gives $9 = 3 \cdot 3$: the gap is 0 and nothing can beat it.
- $x$ prime: the scan falls to 1 and returns `[1, x]`.
- Equal gaps for the two candidates: the strict comparison keeps the $num + 2$ pair, as in the reference.
- Floating-point `sqrt`: for $x \le 10^9 + 2$ the double is accurate enough; starting one too high would only test a non-divisor or a pair with the same smaller member.
