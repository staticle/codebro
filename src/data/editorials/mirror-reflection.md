A ray leaves the southwest corner of a square room of side `p`, hits the east wall at height `q`, and bounces off the mirrored walls. Return the number of the receptor it reaches first. The naive trap is simulating bounces with a position and direction, juggling wall indices and floating-point slopes - the corner may be reached after many bounces and off-by-one errors are easy. The clean solution unfolds the room instead.

## The key observation

Reflecting the room across a wall is equivalent to letting the ray continue straight and mirroring the room. Unfold the room into an infinite grid of `p x p` copies: the bouncing ray becomes the straight line from the origin in direction `(p, q)`. A receptor is a corner, so the ray first meets one at the first lattice corner `(a*p, b*p)` on that line. With `p' = p/g`, `q' = q/g` and `g = gcd(p, q)`, that corner is `(p'*p, q'*p)`: the ray crosses `p'` vertical walls and `q'` horizontal walls. Mapping back to the original room, each wall crossing flips the side, so parity decides whether the final corner is west or east, south or north.

## Approach

- Compute `g = gcd(p, q)`.
- Reduce `p = (p / g) % 2` and `q = (q / g) % 2` - only parities matter.
- If both are odd, the corner is north-east: return `1`.
- If `p` is odd and `q` even, the corner is south-east: return `0`.
- Otherwise `p` is even and `q` odd (coprime parities cannot both be even), the corner is north-west: return `2`.

```text
g = gcd(p, q)
p = (p / g) % 2
q = (q / g) % 2
if p == 1 and q == 1:
    return 1
return 0 if p == 1 else 2
```

The ray is straight in the unfolded grid, so it reaches a corner exactly when both coordinates are multiples of `p`. The first such point has horizontal multiple `p'` and vertical multiple `q'`, since `p'/q' = p/q` in lowest terms. Folding back, an even count of vertical wall crossings leaves the ray on the west wall and an odd count on the east wall; likewise even horizontal crossings mean south and odd mean north. Because `gcd(p', q') = 1`, the two parities are never both even, so the three cases exhaust the possibilities, and each maps to the receptor at that corner: north-east is 1, south-east is 0, north-west is 2.

## Complexity

- **Time:** `O(log min(p, q))` for the Euclidean gcd.
- **Space:** `O(1)`.

## Edge cases

- `p == q`: `p' = q' = 1`, both odd, returns 1 - the ray hits the north-east corner directly.
- `p = 4, q = 2`: `p' = 2`, `q' = 1`, returns 2.
- `p = 2, q = 1`: returns 2, matching the example (the ray ends at the left wall).
- `p = 3, q = 1`: returns 1, matching the example.
- `p = 1, q = 1`: returns 1.
- Large `p` and `q` (`10^4`): the gcd keeps everything in machine integers.
