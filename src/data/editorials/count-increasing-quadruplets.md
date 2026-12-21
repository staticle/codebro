`nums` is a permutation of $1..n$, and we count index quadruplets $i < j < k < l$ with `nums[i] < nums[k] < nums[j] < nums[l]`. Note the middle pair is inverted - $j$'s value is above $k$'s - while the outer values straddle them. With $n \le 4000$, four nested loops are $O(n^4)$ and even a triple loop with a scan is $O(n^3)$ (about $6 \cdot 10^{10}$), so the target is $O(n^2)$. The answer can reach $\binom{4000}{4} \approx 10^{13}$ and needs 64-bit arithmetic.

## The key observation

Fix the middle indices $j < k$. If `nums[j] > nums[k]`, then a quadruplet is formed independently by any $i < j$ with `nums[i] < nums[k]` and any $l > k$ with `nums[l] > nums[j]`. So the count factorizes:

$$f[j][k] = \#\{l > k : nums[l] > nums[j]\}, \qquad g[j][k] = \#\{i < j : nums[i] < nums[k]\},$$

and the middle pair contributes $f[j][k] \cdot g[j][k]$.

## Approach

Both tables are filled by sweeps that update a running count in $O(1)$ per cell.

- For `f`, fix $j$ and start with `cnt` = number of $l > j$ with `nums[l] > nums[j]`. Move $k$ from $j+1$ rightward: if `nums[j] > nums[k]`, record `f[j][k] = cnt`; otherwise $k$ itself was part of `cnt` and must be removed (later $l$ must exceed $k$), so decrement.
- For `g`, fix $k$ and start with `cnt` = number of $i < k$ with `nums[i] < nums[k]`. Move $j$ from $k-1$ leftward: if `nums[j] > nums[k]`, record `g[j][k] = cnt`; otherwise $j$ was counted and must be removed.
- Sum `f[j][k] * g[j][k]` over all middle pairs (the C++ reference accumulates the product during the `g` sweep).

```text
f = g = n x n zero matrices
for j in 1..n-3:
    cnt = count of l > j with nums[l] > nums[j]
    for k in j+1..n-2:
        if nums[j] > nums[k]: f[j][k] = cnt
        else: cnt -= 1
for k in 2..n-2:
    cnt = count of i < k with nums[i] < nums[k]
    for j in k-1 down to 1:
        if nums[j] > nums[k]: g[j][k] = cnt
        else: cnt -= 1
return sum(f[j][k] * g[j][k])
```

Each quadruplet has a unique middle pair $(j, k)$, and once it is fixed the choices of $i$ and $l$ are independent and exactly characterized by the two inequalities - so summing the products counts every quadruplet once. The sweep counts are exact: when the boundary reaches $k$, `cnt` equals the number of eligible positions strictly beyond it, because positions that were counted and are no longer eligible are removed the moment the boundary passes them. The mirrored argument holds for `g`.

## Complexity

- **Time:** $O(n^2)$ - two triangular sweeps plus the final sum.
- **Space:** $O(n^2)$ - the two tables (global arrays in the C++ reference).

## Edge cases

- `n = 4`: a single candidate quadruplet.
- Strictly increasing `nums`: every $j < k$ has `nums[j] < nums[k]`, so no middle pair qualifies, answer 0.
- Strictly decreasing `nums`: middle pairs qualify but no $i < j$ has `nums[i] < nums[k]`, so `g` is all zero, answer 0.
- Unique values (a permutation): no ties, strict inequalities are unambiguous.
- Large answers: up to $\binom{n}{4}$, needs 64-bit.
