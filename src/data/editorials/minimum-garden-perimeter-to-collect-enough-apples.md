The garden is an infinite grid, and the tree at $(i, j)$ carries $|i| + |j|$ apples. We buy an axis-aligned square centered at the origin and want the minimum perimeter that encloses at least `neededApples` apples, with `neededApples` up to $10^{15}$. The naive trap is to count apples cell by cell, or to search over candidate perimeters without a formula - the plot can span tens of thousands of cells per side, so each candidate must be evaluated in constant time.

## The key observation

A square centered at the origin with half-side $x$ is exactly the set $|i| \le x, |j| \le x$, and its perimeter is $8x$. Its apple count has a closed form. For one fixed row $y$, the row contributes

$$\sum_{i=-x}^{x} (|i| + |y|) = x(x+1) + (2x+1)|y|.$$

Summing over $y \in [-x, x]$ and using $\sum |y| = x(x+1)$:

$$F(x) = (2x+1)x(x+1) + (2x+1)x(x+1) = 2x(x+1)(2x+1).$$

Every term is positive, so $F$ is strictly increasing in $x$.

## Approach

Walk $x$ upward from $1$ while $F(x)$ is still below `neededApples`, then return $8x$. Since $F$ is strictly increasing, the first $x$ that reaches the target is the smallest one, hence gives the smallest perimeter.

```text
x = 1
while 2 * x * (x + 1) * (2 * x + 1) < neededApples:
    x += 1
return 8 * x
```

The formula counts every apple inside or on the border of the square exactly once, by summing $|i| + |j|$ over all cells of the plot. Strict monotonicity means $F(x) < neededApples$ for every $x$ below the stopping point and $F(x) \ge neededApples$ from the stopping point on, so no smaller square works and the returned perimeter is minimal.

## Complexity

- **Time:** $O(x)$ where $x = \Theta(\sqrt[3]{neededApples})$; for $10^{15}$ that is about $63{,}000$ iterations.
- **Space:** $O(1)$.

## Edge cases

- `neededApples = 1`: $x = 1$ already gives $12$ apples, so the answer is $8$.
- `neededApples = 12`: exactly the apples of the $x = 1$ square, answer $8$.
- `neededApples = 13`: the first square is too small, answer $16$.
- Large inputs: the products exceed $10^{15}$, so use 64-bit arithmetic.
- The degenerate square $x = 0$ holds only the origin with $0$ apples; since `neededApples >= 1` it is never returned.
