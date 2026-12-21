A car with `capacity` seats drives east and must never carry more than `capacity` passengers. Each trip `[num, from, to]` picks up `num` passengers at `from` and drops them at `to`, with drop-offs happening before pickups at the same location. Return whether all trips can be served. The trap is checking the total number of passengers - they are not in the car at the same time - or simulating every kilometer. Coordinates are at most 1000, so a difference array over stops is both simple and exact.

## Approach

1. Find the largest drop-off point `M` and allocate a difference array `d` of size `M + 1`.
2. For each trip `[x, f, t]`: `d[f] += x` and `d[t] -= x`.
3. Sweep left to right keeping a running occupancy `s += d[i]`. If `s > capacity` at any point, return `false`; otherwise `true`.

At a stop, the negative drop-off is applied before the positive pickup in the running sum, so the occupancy between them is lower than the post-pickup value; checking the post-pickup prefix therefore covers the "drop off first" rule.

```text
M = max(trip.to for trip in trips)
d = [0] * (M + 1)
for [x, f, t] in trips:
    d[f] += x
    d[t] -= x
s = 0
for i in 0..M:
    s += d[i]
    if s > capacity: return false
return true
```

The prefix sum after index `i` equals the number of passengers in the car just after all events at `i`: every trip with `from <= i` has boarded and every trip with `to <= i` has left. Occupancy is constant between stops, so the maximum over the route is the maximum prefix sum, and the check accepts exactly the instances whose peak occupancy fits `capacity`. Since drop-offs precede pickups at a shared coordinate, the intermediate occupancy at a stop is at most the post-pickup sum being checked, so no violation is missed.

## Complexity

- **Time:** $O(T + M)$ where $T$ is the number of trips and $M \le 1000$ the largest coordinate.
- **Space:** $O(M)$ for the difference array.

## Edge cases

- A single trip with `num > capacity`: the prefix exceeds capacity, `false`.
- A single trip with `num == capacity`: `true`.
- Trips that touch at a point: the drop-off frees seats for the pickup.
- Non-overlapping trips: occupancy returns to zero between them, `true`.
- Pickup at `0`: `d[0]` is included in the sweep.
- Total passengers far above capacity but never simultaneous: `true`.
