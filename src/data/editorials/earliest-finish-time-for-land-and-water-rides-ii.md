A tourist must ride exactly one land attraction and one water attraction, in either order. A ride opened at `start` with duration `t` finishes at `start + t` if boarded at its opening time, or later if the tourist is still busy. With `n, m` up to $5 \times 10^4$, trying every land/water pair is $O(nm) = 2.5 \times 10^9$ and is the trap; the pair structure is never needed.

## The key observation

Once the first ride is done, the entire past collapses into one number: the finish time `E`. For any second ride `j`, boarding it as early as possible gives finish `max(start_j, E) + t_j`, which is non-decreasing in `E`. So the best first ride is simply the one that finishes earliest, and no pairing of rides has to be examined.

## Approach

- Define a helper `calc(a1, t1, a2, t2)` for the order "first category, then second":
  - `E = min(a1[i] + t1[i])` over all first-category rides - the earliest possible finish of the first ride.
  - Return `min(max(a2[j], E) + t2[j])` over all second-category rides.
- Evaluate `calc` once for land-then-water and once for water-then-land.
- Return the smaller of the two results.

```text
calc(a1, t1, a2, t2):
    E = min(a1[i] + t1[i] for all i)
    return min(max(a2[j], E) + t2[j] for all j)
return min(calc(landStart, landDur, waterStart, waterDur),
           calc(waterStart, waterDur, landStart, landDur))
```

For a fixed order, the tourist's state after the first ride is fully described by its finish time, and `max(a2[j], E)` is the earliest moment ride `j` can be boarded given that finish. Because `max` is monotone in `E`, any strategy that finishes the first ride later than `E` cannot produce an earlier finish for any second ride, so restricting to the earliest first finish loses nothing. Enumerating all `j` covers every possible second choice, and taking the minimum over both orders covers the "either order" requirement. The helper is exactly the reference's `calc`, applied twice.

## Complexity

- **Time:** $O(n + m)$ - four linear scans total.
- **Space:** $O(1)$ extra.

## Edge cases

- Second ride already open when the first finishes: `max` picks `E` and the ride starts immediately.
- Second ride opening far in the future: its start dominates, and the other order may win overall.
- Example `[5] + [3]` land, `[1] + [10]` water: land first gives `max(1, 8) + 10 = 18`, water first gives `max(5, 11) + 3 = 14`, so the answer is `14`.
- `n = 1` or `m = 1`: the scans degrade gracefully with no special cases.
- Finish times reach $2 \times 10^5$, safe in 32-bit integers but fine in wider ones too.
