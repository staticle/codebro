A binary string is monotone increasing if it is some zeros followed by some ones: $0^p1^{n-p}$ for a split point $p$. We may flip any bit and want the minimum number of flips, with up to $10^5$ bits.

The naive trap is a local greedy: flip a bit whenever you see `"10"`. On `"00011000"` that flips the boundary and then keeps finding new boundaries, costing more than the optimal 2 (flip the two ones to zeros). The right question is not "which bit is wrong now" but "where should the boundary be", because the final string is fully determined by one split point.

## Approach

Try every split $p$: positions $[0, p)$ must be 0 and $[p, n)$ must be 1. For a fixed $p$ the cost is exact and independent per position:

$$\text{cost}(p) = \#\{1 \text{ in prefix } p\} + \#\{0 \text{ in suffix } p\}.$$

Compute it for all $p$ in one sweep. Let `tot` be the total number of zeros and `cur` the zeros seen so far. After reading position $p$:

- ones in the prefix: $p - cur$,
- zeros in the suffix: $tot - cur$.

So $\text{cost}(p) = (p - cur) + (tot - cur)$. The reference starts with `ans = tot` (the split $p = 0$, flip every zero) and minimizes over $p = 1 \ldots n$; $p = n$ (flip every one) is covered by the loop.

```text
tot = count('0' in s)
ans = tot
cur = 0
for p in 1 .. n:
    if s[p-1] == '0': cur += 1
    ans = min(ans, (p - cur) + (tot - cur))
return ans
```

Every monotone string is $0^p1^{n-p}$ for exactly one boundary $p$ (allowing $p = 0$ or $p = n$). For a fixed $p$, each 1 in the prefix and each 0 in the suffix must be flipped, and nothing else; those flips are necessary and sufficient, so $\text{cost}(p)$ is exactly the number of flips reaching that monotone string. Minimizing over all $p$ is therefore the global optimum, and the sweep evaluates each candidate in constant time from two running counts.

## Complexity

- **Time:** $O(n)$ - one counting pass plus one sweep.
- **Space:** $O(1)$ - `tot`, `cur`, `ans`.

## Edge cases

- Already monotone, e.g. `"000111"`: best split is the existing boundary, cost 0.
- All zeros or all ones: 0.
- `"10"`: 1, flip either bit.
- `"00110"`: 1, flip the last bit.
- `"010110"`: 2.
- `"00011000"`: 2 by flipping both ones to zeros, where the boundary greedy does worse.
