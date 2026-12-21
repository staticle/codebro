Choose the fewest people whose combined skills cover every required skill. This is set cover: `m <= 16` required skills but up to 60 people, so enumerating teams is hopeless ($2^{60}$) and greedy is not optimal. The small skill count is the lever - represent each person and each team by a bitmask of covered skills and search over masks, not over people.

## Approach

- Map each required skill to a bit index and build `p[i]`, the mask of skills person `i` has.
- Let `f[mask]` be the minimum team size covering `mask`: `f[0] = 0`, everything else infinity.
- Two companion arrays record the path: `g[mask]` is the person added to reach `mask`, `h[mask]` the previous mask.
- Iterate masks in increasing numeric order. If `f[mask]` is finite, try every person: when `f[mask] + 1 < f[mask | p[j]]`, relax it and set `g = j`, `h = mask`.
- Reconstruct from the full mask `(1 << m) - 1`, following `h` back to 0.

Increasing order is a valid topological order because every transition goes to a superset: `mask | p[j] >= mask`, and equality never improves (`f[mask] + 1 < f[mask]` is false). So this is a shortest-path computation on a DAG of masks, with `g` and `h` as parent pointers.

```text
f[0] = 0
for mask in 0 .. 2^m - 1:
    if f[mask] == inf: continue
    for j in 0 .. n - 1:
        next = mask | p[j]
        if f[mask] + 1 < f[next]:
            f[next] = f[mask] + 1
            g[next] = j; h[next] = mask
team = []
mask = 2^m - 1
while mask != 0:
    team.append(g[mask]); mask = h[mask]
return team
```

`f` is the shortest-path distance from `0` in a DAG whose edges mean "add person `j`", so after the scan it is optimal for every reachable mask - in particular the full one, giving a team of minimum size. The `h` chain lists the masks along a shortest path and `g` names the person on each edge, so the reconstructed indices form exactly such an optimal team, covering all skills.

## Complexity

- **Time:** `O(2^m * n)` - up to 65,536 masks times 60 people.
- **Space:** `O(2^m)` - three arrays over masks.

## Edge cases

- A person with no skills never improves a mask and is never chosen.
- Several people may share a skill mask; whichever relaxes first wins.
- One person covering everything yields a single-element team.
- `people[i]` may be empty.
- Any valid minimum team is accepted - the output order is arbitrary.
- `m = 16` is the worst case: 65,536 masks.
