Make every element divisible by its predecessor by incrementing elements at indices $i > 0$, minimizing the total number of increments. With $n \le 100$ and values up to $50$, the trap is greedily rounding each element up to the next multiple of the previous element's final value: a locally larger value can divide a later element exactly and save more than it costs, so the optimum sometimes pays extra now. The decision at each step depends on the previous element's final value, which motivates a DP over that value.

## The key observation

Divisibility only couples neighbors, and the only thing element $i$ passes to element $i+1$ is its final value. So the state after processing index $i$ is just "the value `nums[i]` ends at, and the minimum increments spent to get there" — everything else is irrelevant.

## Approach

Keep a map `f` from the previous element's final value to the minimum operations. For each new input $x$, every reachable state `(pre, cost)` produces new values that are multiples of `pre` and at least $x$ — the smallest is `ceil(x / pre) * pre`, and larger multiples are kept too because a bigger value can divide a later element exactly. The cost of landing on value `cur` is `cost + cur - x`. The enumeration stops at $100$: inputs are at most $50$, and the smallest feasible multiple always stays under $100$, so a value above it would only add increments. The answer is the minimum over all final states; `nums[0]` is never touched.

```text
f = { nums[0]: 0 }
for x in nums[1:]:
    g = empty map
    for pre, cost in f:
        cur = ceil(x / pre) * pre       // smallest multiple of pre that is >= x
        while cur <= 100:
            g[cur] = min(g[cur], cost + cur - x)
            cur += pre
    f = g
return min(f.values())
```

Correctness is an invariant: after processing index $i$, `f[v]` is the minimum number of increments making `nums[0..i]` beautiful with `nums[i] == v` (absent means unreachable). Inductively, `nums[i]` can end at $v$ only if $v$ is a multiple of some previous final value `pre` and $v \ge x$ — increments are non-negative — and the cheapest way costs `f[pre] + (v - x)`; the loop enumerates exactly those `(pre, v)` pairs and keeps the minimum per value, collapsing states that agree on what the future can observe. Since the divisibility constraint is purely between neighbors, chaining these local choices builds every valid beautiful array, and the final minimum ranges over all possible endings.

## Complexity

- **Time:** $O(n \cdot V^2)$ worst case with $V = 100$ values: at most $100$ states per step, each enumerating at most $100$ multiples.
- **Space:** $O(V)$ — two maps of at most $100$ entries.

## Edge cases

- A single-element array returns $0$; the map holds `nums[0]` and the minimum is its cost.
- An already-beautiful array returns $0$ — the smallest multiple of `pre` that is $\ge x$ is $x$ itself when `pre` divides $x$.
- Values are at least $1$, so there is no division by zero.
- `[3,7,9]` gives $2$: rounding $7$ up to $9$ costs $2$, and $9$ already divides $9$.
- A state with `pre = 1` branches to every value, since $1$ divides everything.