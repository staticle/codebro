Assign each city a distinct value from 1 to $n$ to maximize the sum over roads of the values at both ends. Rewriting the objective per city is the whole problem: a road `(a, b)` contributes `val[a] + val[b]`, so each city's value is multiplied by its degree - the number of roads touching it. The total is $\sum_c deg[c] \cdot val[c]$, and we want to pair the largest values with the largest degrees. Traps: iterating roads to recompute values, brute-forcing assignments, and 32-bit overflow - with $5 \cdot 10^4$ roads the answer can exceed $2^{31}$.

## Approach

1. Count the degree of every city: for each road, increment both endpoints.
2. Sort the degrees ascending.
3. Assign values 1 to $n$ in ascending order to the sorted degrees.
4. Return $\sum_{i=1}^{n} i \cdot deg_{sorted}[i-1]$.

This is the rearrangement inequality: for two sequences sorted the same way, the sum of products is maximized (and minimized when one is reversed). The reference simply sorts and multiplies, which is exactly assigning 1 to the smallest degree, 2 to the next, and so on.

```text
deg = [0] * n
for (a, b) in roads:
    deg[a] += 1
    deg[b] += 1
sort deg ascending
ans = 0
for i in 1 .. n:
    ans += i * deg[i - 1]
return ans
```

Correctness: the total importance equals $\sum_c deg[c] \cdot val[c]$ because each road's two endpoints contribute exactly once each to their cities' terms. The values form a permutation of $1..n$. If two cities have degrees $d_1 < d_2$ but values $v_1 > v_2$, swapping their values changes the total by $(d_1 v_2 + d_2 v_1) - (d_1 v_1 + d_2 v_2) = (d_2 - d_1)(v_1 - v_2) > 0$, so any assignment with such an inversion can be improved. The sorted pairing has no inversion and is therefore optimal. Cities with degree 0 take the smallest values and contribute nothing either way.

## Complexity

- **Time:** `O(n log n + m)` - sorting the degrees plus one pass over the roads.
- **Space:** `O(n)` - the degree array.

## Edge cases

- Isolated cities: degree 0, they take the leftover small values and add nothing.
- Every city with equal degree: any assignment is equally good and the total is fixed.
- `n = 2` with one road: values 1 and 2, answer 3.
- A single road among many cities: only its endpoints have positive degree, so they receive $n$ and $n-1$.
- Large answer: accumulate in 64 bits (`long` in Java; JavaScript numbers stay exact below $2^{53}$, which is enough here).
