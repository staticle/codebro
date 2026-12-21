A circle must be divided into `n` equal slices using only valid cuts: a straight line through the center touching two edge points (a diameter), or a line from the center to one edge point (a radius). With `n <= 100` one could imagine geometric search, but the answer depends only on the parity of `n`.

The naive traps are `n - 1` (the usual number of cuts to produce `n` pieces in general position) and `ceil(n / 2)` for every `n`. Both fail: `n = 1` needs no cut at all, and odd `n > 1` needs `n` cuts, not `ceil(n / 2)`.

## The key observation

Parity decides everything. When `n` is even, `n / 2` diameters at angles $2\pi i/n$ are all valid slice boundaries, and each cut can add at most two slices, so `n / 2` is optimal. When `n` is odd and greater than one, a diameter would pair opposite slices and force mirror symmetry, hence an even slice count; every cut must therefore be a radius. The first radius creates no new slice and each later radius splits one existing slice into two, so `n` radius cuts give `n` slices and fewer cannot. `n = 1` is degenerate: one slice already, zero cuts.

## Approach

The reference solution is the closed form

```text
if n > 1 and n is odd:
    return n
return n / 2        // integer shift, also covers n = 1
```

Equivalently `n if (n > 1 and n & 1) else n >> 1`. The bit test `n & 1` checks oddness; `n >> 1` is the floor of `n / 2`, which for even `n` is exact and for `n = 1` gives `0`.

The case split is exhaustive: `n = 1` is handled by the second branch, odd `n > 1` by the first, and every even `n` by the second. The constructions above show each value is achievable, and the lower-bound argument - at most two slices added per diameter, at most one per radius after the first - shows it cannot be beaten. Since there is nothing to store or iterate over, the formula is exact for every input in range.

## Complexity

- **Time:** $O(1)$ - one comparison and one arithmetic operation.
- **Space:** $O(1)$.

## Edge cases

- `n = 1` - already a single slice; returns `0`.
- `n = 2` - one diameter; returns `1`.
- `n = 3` - three radii; returns `3`, not `2`.
- `n = 4` - two perpendicular diameters; returns `2`.
- Even `n = 100` - returns `50`.
- The parity test uses a bit mask, so it is correct for all positive integers, but `n` is guaranteed at least `1`.
