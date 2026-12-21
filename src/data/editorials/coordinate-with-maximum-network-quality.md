Each tower at $(x_i, y_i)$ with quality $q_i$ contributes $\lfloor q_i / (1 + d) \rfloor$ to the network quality at a point, where $d$ is the Euclidean distance, and only if $d \le$ `radius`. We must return the integral point with maximum total quality, breaking ties by the lexicographically smallest non-negative coordinate. The naive trap is assuming the optimum must sit on a tower: a point between two towers can receive partial signal from both and beat either alone. The other trap is trying to optimize continuously - unnecessary, because coordinates are bounded by 50, leaving only $51 \times 51$ candidate points.

## Approach

- Iterate $x$ from 0 to 50 and $y$ from 0 to 50, in lexicographic order.
- For each candidate, sum over all towers: compute the Euclidean distance $d = \sqrt{(x - x_i)^2 + (y - y_i)^2}$; if $d \le$ `radius`, add $\lfloor q_i / (1 + d) \rfloor$.
- Keep the candidate only when its total is strictly greater than the best seen so far. Strict comparison means the first point reaching a given maximum stays, and since the scan is in lexicographic order that is the lexicographically smallest one.
- Return the stored best coordinate, initialized to `[0, 0]`.

```text
best = 0
ans = [0, 0]
for x in 0 .. 50:
    for y in 0 .. 50:
        total = 0
        for (xi, yi, qi) in towers:
            d = sqrt((x - xi)^2 + (y - yi)^2)
            if d <= radius:
                total += floor(qi / (1 + d))
        if total > best:
            best = total
            ans = [x, y]
return ans
```

The scan examines every integral point in the square that contains all towers, so it certainly examines the optimum if the optimum lies there. A point outside the towers' bounding box can be projected onto the box without increasing its distance to any tower, hence each tower's contribution does not decrease - so some optimal point always lies in the scanned region. For each candidate the quality is computed exactly by the formula, and the strict update implements the tie-break: among equal maxima only the first in lexicographic order survives. Integer coordinates and a floor after each division match the definition.

## Complexity

- **Time:** $O(51^2 \cdot T)$ where $T$ is the number of towers - at most about 130,000 distance evaluations, which is immediate.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- One tower: its own coordinate has $d = 0$ and returns quality $q$, and no other point can exceed that.
- Ties in quality: the lexicographically smallest coordinate wins because of the strict `>`.
- Towers out of range: their contribution is zero, so distant candidates can score nothing.
- Zero-quality towers contribute nothing everywhere.
- All qualities zero: every point ties at 0 and the scan never updates, so `[0, 0]` is returned as the smallest non-negative coordinate.
- Several towers at one coordinate: contributions simply add.
