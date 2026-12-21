The robot executes the same instruction string forever on an infinite plane, starting at the origin facing north, and we must decide whether it stays inside some circle. The trap is to simulate many repetitions and guess, or to require that a single lap returns to the origin - a lap that ends facing a different direction is already bounded.

## The key observation

One lap produces a net translation $d$ and a net rotation $r \in \{0°, 90°, 180°, 270°\}$. If $r = 0$, every lap adds the same $d$, so the robot is bounded exactly when $d = 0$. If $r \neq 0$, lap $t$ adds $R^t d$; over four laps these rotated vectors sum to zero, so the whole trajectory repeats with period at most four laps and is bounded for any $d$. The answer is therefore "$d = 0$ or $r \neq 0$".

## Approach

- Track a heading index `k` in `0..3` and an array `dist[4]` counting how many `G` steps were taken under each heading.
- `L` advances the heading by one modulo 4; `R` advances it by three (equivalently, one step back).
- Opposite headings are `0/2` and `1/3`, so the net displacement is zero exactly when `dist[0] == dist[2]` and `dist[1] == dist[3]`.
- Return that condition or `k != 0`.

```text
k = 0
dist = [0, 0, 0, 0]
for c in instructions:
    if c == 'L': k = (k + 1) % 4
    else if c == 'R': k = (k + 3) % 4
    else: dist[k] += 1
return (dist[0] == dist[2] and dist[1] == dist[3]) or k != 0
```

The counts per heading are the net step vectors: steps under opposite headings cancel pairwise, so equal counts mean zero displacement. The final `k` is the heading after one lap, and only whether it is north (0) matters. If the displacement is zero, the robot returns to the origin every lap and is trivially bounded. If the heading changed, the four-lap rotation argument shows the trajectory is periodic, hence bounded, regardless of the displacement. If the heading is north and the displacement is not zero, each lap shifts the entire trajectory by the same nonzero vector, so the distance from the origin grows without bound. These three cases are exhaustive, so the boolean is exact.

## Complexity

- **Time:** `O(n)` - one pass over the instruction string.
- **Space:** `O(1)` - a heading and four counters.

## Edge cases

- `"G"`: displacement north, heading north, returns `false`.
- `"L"`: no movement but the heading rotates, returns `true` - the robot spins in place.
- `"GL"`: nonzero displacement but heading west, returns `true`.
- `"GGLLGG"`: the lap returns to the origin, `true`.
- `"GG"`: pure drift north, `false`.
- `"R"`: heading changes with no movement, `true`.
