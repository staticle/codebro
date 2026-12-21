A planet of mass `mass` collides with asteroids in any order: if its mass is at least the asteroid's, the asteroid is destroyed and its mass is added; otherwise the planet dies. Decide whether all asteroids can be destroyed, with up to `10^5` asteroids. The naive traps are trying orders (factorial) or sorting descending and giving up at the first asteroid that is too big - descending order can fail even when success is possible, e.g. `mass = 3` with `[2, 5]`: eating `2` first raises the mass to `5`, which then destroys `5`.

## Approach

Sort ascending and always eat the smallest remaining asteroid. If it does not fit, nothing fits (everything left is at least as large) and the mass can never grow again, so return false. Otherwise absorb it and continue. If the loop finishes, everything was destroyed.

```text
sort asteroids ascending
for x in asteroids:
    if mass < x:
        return false
    mass += x
return true
```

Why is smallest-first safe? After `t` steps greedy has eaten the `t` smallest asteroids, so its mass is `mass + (sum of the t smallest)`. Any strategy that has destroyed `t` asteroids has mass at most that same value, because no `t` asteroids sum to more than the `t` smallest. If greedy is stuck, its mass is below the smallest remaining asteroid, and every other strategy with `t` destroyed is no heavier - so it cannot eat anything either. Greedy therefore succeeds whenever any strategy can, and it never rejects prematurely.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n)` for the scan.
- **Space:** `O(1)` extra beyond the sorted input (or `O(n)` if a copy is made).

## Edge cases

- One asteroid equal to `mass`: destroyed, true.
- `mass` smaller than every asteroid: false immediately.
- The running mass can reach about `10^10` (`10^5 + 10^5 * 10^5`), so typed languages need 64-bit integers.
- All asteroids equal: order does not matter.
- `mass = 1`, asteroids `[1]`: true.
