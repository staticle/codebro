You are given `nums` and `cost`, where raising or lowering `nums[i]` by one costs `cost[i]`, and you must make every element equal. With `n` up to $10^5$ and values up to $10^6$, trying every possible target and rescoring the array is too slow, and a ternary search over the answer hides the fact that the cost function has a very specific structure. The reference solution instead sorts by value and scores every candidate target in $O(1)$ using prefix sums.

## The key observation

For a fixed target $x$ the total cost is

$$\text{cost}(x) = \sum_i \text{cost}[i] \cdot |\text{nums}[i] - x|,$$

a convex piecewise-linear function whose slope changes only at the values appearing in `nums`. Its minimum is at a weighted median, and a weighted median is always one of the array values - so it is enough to evaluate $\text{cost}$ at each `nums[i]` and take the best. Sorting the pairs once makes each evaluation cheap.

## Approach

Sort the pairs $(nums[i], cost[i])$ by value. Build prefix sums over the sorted order: $f[i]$ is the weighted value sum of the first $i$ pairs and $g[i]$ is the weight sum.

For the candidate $x = arr[i-1].a$:

- Every element on the left (indices $< i$) is at most $x$; raising it to $x$ costs $x \cdot b - a \cdot b$ each, so the left total is $x \cdot g[i-1] - f[i-1]$.
- Every element on the right (indices $\ge i$) is at least $x$; lowering it costs $a \cdot b - x \cdot b$ each, so the right total is $(f[n] - f[i]) - x \cdot (g[n] - g[i])$.

The candidate's cost is the sum of both, and the answer is the minimum over all $i$.

```text
arr = pairs (nums[i], cost[i]) sorted by value
f[i] = f[i-1] + arr[i-1].a * arr[i-1].b     for i = 1..n
g[i] = g[i-1] + arr[i-1].b                 for i = 1..n
ans = infinity
for i = 1..n:
    x = arr[i-1].a
    left  = x * g[i-1] - f[i-1]
    right = (f[n] - f[i]) - x * (g[n] - g[i])
    ans = min(ans, left + right)
return ans
```

For a fixed $x$ the split at $i$ is exact: left elements contribute $x - a$ increments weighted by $b$, right elements contribute $a - x$ decrements weighted by $b$, so `left + right` equals $\text{cost}(x)$ - no approximation. The only remaining question is whether the minimizer is among the candidates. The slope of $\text{cost}$ at $x$ is (weight left of $x$) minus (weight right of $x$); it is non-positive until the cumulative weight passes half the total, so the minimum is attained where that crossing happens, i.e. at an element of `nums`. Evaluating all of them therefore includes the global optimum.

## Complexity

- **Time:** $O(n \log n)$ - one sort dominates; prefix sums and the scan are linear.
- **Space:** $O(n)$ - the sorted pairs and the two prefix arrays.

## Edge cases

- `n = 1`: the answer is `0`, since the array is already equal.
- All elements already equal: every candidate costs `0`.
- Equal costs: the median is the ordinary median, and all candidates around it score the same.
- Duplicate values: several candidates share a value; the minimum is unaffected.
- Large products: $10^5 \cdot 10^6 \cdot 10^6$ needs 64-bit arithmetic; the statement guarantees the final answer fits in a double.
