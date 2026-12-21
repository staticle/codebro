Paint `n` houses with `k` colors, no two adjacent houses the same, minimizing total cost. `n` is at most 100 and `k` at most 20. Greedy - giving each house its cheapest allowed color - fails, because a cheap choice now can force an expensive one next. Brute force is $k^n$. The natural state is (house, last color), which already gives a polynomial DP.

## Approach

Let `f[j]` be the minimum cost of painting the houses processed so far with the last one in color `j`.

1. Initialize `f = costs[0]`.
2. For each following house `i`, build `g[j] = costs[i][j] + min(f[h] for h != j)`.
3. Replace `f` with `g`.
4. Return `min(f)`.

```text
f = costs[0]
for i in 1 .. n-1:
    g = costs[i]
    for j in 0 .. k-1:
        t = min(f[h] for h in 0 .. k-1 if h != j)
        g[j] += t
    f = g
return min(f)
```

The follow-up asks for `O(nk)`. Precompute the smallest and second smallest entries of `f` plus the index of the smallest. For color `j`, the minimum over `h != j` is the smallest value unless `j` is its index, in which case it is the second smallest. Each row then costs `O(k)` and the whole algorithm `O(nk)`. Ties are harmless: if `j` is not the unique minimum index, the smallest value is still the correct minimum.

Correctness by induction: after houses `0..i`, `f[j]` is the minimum total cost of a legal coloring of those houses ending in color `j`. The base case is house 0. For house `i+1` in color `j`, the previous house must be some `h != j`, and `f[h]` is optimal for each such `h`, so adding `costs[i+1][j]` to the minimum over `h != j` is optimal. The final answer minimizes over the last color because any color may end the row.

## Complexity

- **Time:** `O(nk²)` for the direct reference, `O(nk)` with the two-minimum optimization.
- **Space:** `O(k)` - two rows of the DP.

## Edge cases

- `n = 1`: the answer is `min(costs[0])`.
- `k = 2`: colors must alternate, and the DP handles it without special casing.
- Ties for the cheapest previous color: the second minimum is required, not optional.
- All costs are positive, so no sign or overflow tricks are needed; the maximum total is `100 · 20 · 20 = 40000`.
