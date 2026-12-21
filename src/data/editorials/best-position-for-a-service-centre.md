Choose a point in the plane minimizing the sum of Euclidean distances to up to 50 given customer positions, and return that minimum sum (the geometric median problem). The naive trap is a grid or nested ternary search: the coordinate grid is continuous and unbounded, and naive alternating minimization can crawl or stall near precision limits. The function is convex, so a gradient descent with a shrinking step converges reliably to the global minimum, which is what the reference implements.

## Approach

Let $F(x,y) = \sum_i \sqrt{(x-x_i)^2 + (y-y_i)^2}$, a sum of norms and therefore convex. Start at the centroid of the points. Each iteration computes the gradient $g_x = \sum_i (x-x_i)/d_i$ and $g_y = \sum_i (y-y_i)/d_i$, where $d_i$ is the distance to point $i$ (a $10^{-8}$ guard in the denominator avoids division by zero for coincident points), along with the current distance sum. Move against the gradient with step size `alpha`, then multiply `alpha` by the decay factor 0.999. Stop when both components of the step are at most $10^{-6}$, and return the distance sum computed at the current point.

```text
x, y = centroid of positions
alpha = 0.5
decay = 0.999
eps = 1e-6
loop:
    grad_x = grad_y = 0
    dist = 0
    for (x1, y1) in positions:
        a = x - x1
        b = y - y1
        c = sqrt(a*a + b*b)
        grad_x += a / (c + 1e-8)
        grad_y += b / (c + 1e-8)
        dist += c
    dx = grad_x * alpha
    dy = grad_y * alpha
    x -= dx
    y -= dy
    alpha *= decay
    if |dx| <= eps and |dy| <= eps:
        return dist
```

Since $F$ is convex, every local minimum is a global one, and gradient descent with a step size that decreases geometrically approaches such a minimum. The stopping test bounds the size of the remaining step rather than the exact gradient norm, and `dist` is evaluated at the last iterate before that final negligible step, so the returned value is within the required $10^{-5}$ tolerance of the optimum. The guard only perturbs terms whose true distance is essentially zero.

## Complexity

- **Time:** $O(I \cdot n)$, where $I \approx 1.3 \times 10^4$ iterations is set by $\alpha = 0.5$, decay $0.999$ and $\epsilon = 10^{-6}$, and `n` is the number of points.
- **Space:** $O(1)$ beyond the input array.

## Edge cases

- One point: the answer is 0.
- Coincident points: the `1e-8` guard keeps the gradient finite.
- Collinear points: the minimum may be attained on a segment, and any point of it gives the same distance sum.
- Points on an axis or at the origin: handled uniformly, no special casing.
- The answer is only required to be accurate to $10^{-5}$, so the fixed iteration constants are sufficient for coordinates in $[0, 100]$.
