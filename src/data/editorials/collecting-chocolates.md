There are `n` chocolate types arranged in a cycle. Buying the type currently at position `i` costs `nums[i]`, and one operation costs `x` and rotates every type one position. Buy each type exactly once, minimizing the total. With `n` up to 1000 and prices up to $10^9$, the naive trap is simulating operation by operation with a greedy purchase, or recomputing all prices for every possible number of operations in cubic time. The useful structure is that after `j` operations each type has visited `j + 1` consecutive positions, and we may buy it at any point along the way.

## Approach

Fix the total number of operations to `j`. Each type then passes through positions `i, i-1, ..., i-j` (cyclically), so the cheapest way to buy type `i` is the minimum price over those positions. The total is `j * x` plus the sum of those minima. Since `j >= n` only repeats positions already seen and adds rotation cost, it suffices to try `j = 0..n-1`.

Build a table `f[i][j]` for the minimum price type `i` can be bought at with `j` rotations: `f[i][0] = nums[i]` and `f[i][j] = min(f[i][j-1], nums[(i-j) mod n])`. Then take the minimum of `j * x + sum(f[i][j])` over `j`.

```text
minCost(nums, x):
    n = len(nums)
    for i in 0..n-1:
        f[i][0] = nums[i]
        for j in 1..n-1:
            f[i][j] = min(f[i][j-1], nums[(i-j+n) % n])
    ans = infinity
    for j in 0..n-1:
        ans = min(ans, j * x + sum(f[i][j] for i in 0..n-1))
    return ans
```

By induction on `j`, `f[i][j]` is exactly the minimum of `nums` over the `j + 1` positions type `i` has visited after `j` operations. Any strategy performing `j` operations pays `j * x` in rotations and at least `f[i][j]` for each type, so it costs at least the candidate for `j`; and that candidate is attainable by buying each type when it sits at its cheapest visited position. Trying every `j` below `n` therefore covers the optimum.

## Complexity

- **Time:** $O(n^2)$ - filling the table and evaluating each rotation count.
- **Space:** $O(n^2)$ for the table in the reference implementation (it could be reduced to $O(n)$ by keeping one row).

## Edge cases

- `n = 1`: the answer is `nums[0]`; rotating can only add `x`.
- Very large `x`: zero operations wins.
- All prices equal: zero operations wins.
- Large values: the sum can reach $n \cdot 10^9$ plus $n \cdot x$, so use 64-bit arithmetic.
- A cheap chocolate far around the cycle: it is reached after enough rotations, which the table captures.
