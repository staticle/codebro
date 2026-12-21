Maximize the robbed amount when two adjacent houses may not both be robbed if they share a color. The classic House Robber I DP assumes every neighbor is forbidden, which is too strong here, and an $O(n^2)$ DP that scans left from each house is too slow for $n$ up to $10^5$. The fix is to carry whether the previous house was robbed as part of the state, restoring $O(1)$ per house.

## Approach

A two-state linear DP over the prefix: `g` is the best total with the current house robbed, `f` the best total with it not robbed. Initialize `f = 0` and `g = nums[0]`. Moving to house `i`, compare `colors[i-1]` with `colors[i]`:

- Colors differ: house `i` may be robbed regardless of house `i-1`, so the new `g` is `max(f, g) + nums[i]`.
- Colors equal: robbing both is illegal, so house `i-1` must be unrobbed and the new `g` is `f + nums[i]`.

Either way the new `f` is `max(f, g)`, because skipping house `i` is always allowed. Return `max(f, g)` at the end.

```text
f = 0            // best with house i-1 NOT robbed
g = nums[0]      // best with house 0 robbed
for i in 1 .. n-1:
    if colors[i-1] == colors[i]:
        new_g = f + nums[i]         // previous house must be unrobbed
    else:
        new_g = max(f, g) + nums[i]
    new_f = max(f, g)
    (f, g) = (new_f, new_g)
return max(f, g)
```

Correctness: the invariant is that after processing house `i`, `f` and `g` are the optimal totals over the prefix `[0..i]` subject to house `i` being unrobbed and robbed respectively. The transitions enumerate both possibilities for house `i` exactly, and the color check gates precisely the one illegal combination - `i-1` and `i` both robbed with equal colors. Every path through the states yields a legal selection, so the final `max(f, g)` is the optimum.

## Complexity

- **Time:** $O(n)$ - one pass with $O(1)$ work per house.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: the loop never runs and the answer is `nums[0]`.
- All houses the same color: the rule reduces to classic House Robber I (no two adjacent).
- All colors distinct: the constraint never bites and the answer is the sum of all values.
- Money is at least 1, so there is never a reason to skip a house you are allowed to take.
- Totals reach $10^5 \cdot 10^5 = 10^{10}$, so use 64-bit accumulators in Java, C++ and Go.
