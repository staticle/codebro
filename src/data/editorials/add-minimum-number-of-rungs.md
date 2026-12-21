Rungs are strictly increasing, you start at the floor (height 0), and you can only climb `dist` at a time; insert rungs at any positive integer heights so the last rung is reachable, minimizing how many you insert. Heights go up to 10^9, so simulating step by step (insert, move, insert, ...) can take up to 10^9 iterations per gap - that is the trap. The problem collapses once you look at each gap between consecutive heights independently.

## The key observation

The gaps are independent: rungs inserted between `a` and `b` never help cross a different gap, because any climb that leaves the interval `[a, b]` must still jump from the last rung at or below `b` to something above it. For one gap of size `g = b - a` you need every hop to be at most `dist`. With `k` inserted rungs there are `k + 1` hops, so you need `k + 1 >= ceil(g / dist)`, i.e. `k >= ceil(g / dist) - 1`. Equally spaced rungs achieve it, so `k = ceil(g / dist) - 1 = floor((g - 1) / dist)`.

## Approach

- Prepend 0 to `rungs` - the floor is your starting height, and the gap up to the first rung counts too.
- For each consecutive pair `(a, b)`: add `(b - a - 1) // dist` to the answer.
- Return the total.

The reference is exactly `sum((b - a - 1) // dist for a, b in pairwise([0] + rungs))` - the integer identity `ceil(g / dist) - 1 = (g - 1) // dist` does all the work.

```text
prev = 0
ans = 0
for h in rungs:
    ans += (h - prev - 1) // dist
    prev = h
return ans
```

For a gap `g`, `k` rungs give `k + 1` hops of at most `dist` each, so `(k + 1) * dist >= g` is necessary - no arrangement with fewer than `ceil(g / dist) - 1` rungs works. Placing rungs at `a + dist, a + 2*dist, ...` makes every hop exactly `dist` except possibly the last, which is at most `dist`, so the bound is achievable. Summing over gaps is optimal because the gaps are disjoint and independent: any insertion lies in exactly one gap and can only help that gap. Hence the total is the sum of the per-gap minima.

## Complexity

- **Time:** `O(n)` - one arithmetic step per gap.
- **Space:** `O(1)` beyond the input (the Python reference builds a new list, `O(n)`).

## Edge cases

- First rung higher than `dist`: the floor-to-first-rung gap needs rungs too; forgetting to prepend 0 is the classic bug (`[3, 4, 6, 7]`, `dist = 2` needs one rung at height 1).
- Gap exactly `dist`: `(g - 1) // dist = 0`.
- `dist` larger than every height: answer 0.
- A single rung: one gap from the floor.
- Large heights: differences fit comfortably in 64-bit integers; with `dist = 1` the count can be about 10^9, still fine.
- `[1, 3, 5, 10]` with `dist = 2`: gaps 1, 2, 2, 5 contribute 0 + 0 + 0 + 2 = 2.
