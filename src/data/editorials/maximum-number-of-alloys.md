We have `n` metals with `stock[j]` units and price `cost[j]`, and `k` machines; machine `i` needs `composition[i][j]` units of metal `j` per alloy. All alloys must come from one machine, and we want the maximum count within `budget`. Counts can reach `2 * 10^8`, so testing every count linearly is the naive trap. For a fixed machine, though, the cost of making `m` alloys is monotone in `m`, which is exactly the shape binary search likes.

## The key observation

For machine `c` and target `m`, the units of metal `j` to buy are `max(0, m * c[j] - stock[j])`, costing that many times `cost[j]`. The total cost never decreases as `m` grows, so the feasible counts form a prefix `0..M`. Binary search finds `M`; doing this for each machine and taking the maximum gives the answer. `budget + stock[0]` is a safe upper bound: every alloy uses at least one unit of metal 0, and units beyond `stock[0]` cost at least one coin each.

## Approach

- Initialize `ans = 0`.
- For each machine composition `c`:
  - Binary search `m` in `[0, budget + stock[0]]`.
  - For a midpoint, compute `sum(max(0, mid * c[j] - stock[j]) * cost[j])`.
  - If the cost is within budget, move the lower bound up; otherwise move the upper bound down.
- Update `ans` with the best feasible `m` for that machine.
- Return `ans`.

```text
ans = 0
for c in composition:
    lo, hi = 0, budget + stock[0]
    while lo < hi:
        mid = (lo + hi + 1) // 2
        need = 0
        for j in 0 .. n - 1:
            need += max(0, mid * c[j] - stock[j]) * cost[j]
        if need <= budget:
            lo = mid
        else:
            hi = mid - 1
    ans = max(ans, lo)
return ans
```

For a fixed machine, feasibility is downward closed: making fewer alloys needs no more of any metal, hence no more money. The binary search keeps `lo` feasible (`0` always is) and `hi` at or above the optimum, and the upper midpoint `(lo + hi + 1) // 2` guarantees progress, so it terminates with `lo` equal to the largest feasible count. Since every alloy must be produced by a single machine, the best over machines is the global optimum. The upper bound is valid because `m` alloys consume at least `m` units of metal 0: at most `stock[0]` are free and each remaining unit costs at least `cost[0] >= 1`.

## Complexity

- **Time:** `O(k * n * log(budget + max stock))` - a binary search per machine, each step summing over `n` metals.
- **Space:** `O(1)` extra.

## Edge cases

- `budget = 0` with enough stock: the answer can still be positive.
- No machine can make even one alloy: answer `0`.
- `mid * c[j]` can reach `2 * 10^10` and the cost sum `2 * 10^14`; use 64-bit arithmetic.
- `n = 1`, `k = 1`: a single metal and machine, pure division with leftover stock.
- Stock exceeding a requirement: the `max(0, ...)` term contributes nothing for that metal.
