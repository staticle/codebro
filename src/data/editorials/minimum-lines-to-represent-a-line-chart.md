Each `[day, price]` is a point, adjacent points in day order are connected, and we need the minimum number of straight lines covering all those segments. A segment continues the previous line exactly when the slope is unchanged, so the answer is the number of slope changes plus one - zero for a single point - found in a single pass over the points sorted by day. Traps: comparing slopes as floating-point ratios (coordinates up to $10^9$ make precision loss real), forgetting to sort by day, and multiplying differences in 32-bit integers (a product of two differences can reach $10^{18}$).

## Approach

1. Sort `stockPrices` by day. Days are distinct, so after sorting every consecutive pair has a positive `dx`.
2. Keep the previous direction as `(dx, dy)`, initialized to the sentinel `(0, 1)`.
3. For each consecutive pair compute `(dx1, dy1) = (x1 - x, y1 - y)`.
4. If `dy * dx1 != dx * dy1`, the slope changed and a new line starts: increment `ans`.
5. Update `(dx, dy) = (dx1, dy1)`.

The comparison is cross-multiplication: two slopes are equal iff `dy/dx == dy1/dx1`, i.e. `dy * dx1 == dx * dy1`, computed exactly with 64-bit products (Java and C++ cast to `long`/`long long`). The sentinel `(0, 1)` makes the first segment always differ from "previous" because `dx1 > 0`, so the first pair counts one line; with a single point the loop never runs and the answer is 0.

```text
sort points by day
ans = 0
dx, dy = 0, 1
for i in 1 .. n-1:
    x, y = points[i-1]
    x1, y1 = points[i]
    dx1, dy1 = x1 - x, y1 - y
    if dy * dx1 != dx * dy1:
        ans += 1
    dx, dy = dx1, dy1
return ans
```

Correctness: after sorting, consecutive segments share an endpoint, so they lie on one line iff their direction vectors are proportional, which is exactly the cross-product test - no division and no precision loss. `ans` counts the segments that begin a new line, one per maximal run of collinear segments; a run is exactly one line, and one line cannot cover segments from two different runs, so `ans` is the minimum. For $n = 1$ there are no segments and zero lines.

## Complexity

- **Time:** `O(n log n)` - sorting dominates; the scan is `O(n)`.
- **Space:** `O(1)` extra - only the previous direction and the counter (the sort may use `O(log n)` stack).

## Edge cases

- One point: 0 lines.
- Two points: 1 line.
- All points collinear: 1.
- Equal prices: `dy = 0`, a horizontal run, and the cross multiplication still tests it correctly.
- Large coordinates: differences fit in 64 bits, and their products require it.
- Days are distinct by the constraints, so `dx` is never 0 and no division is ever needed.
