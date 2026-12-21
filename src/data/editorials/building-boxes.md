Place `n` unit cubes in the corner of a cubic room so that every cube's four vertical sides are adjacent to a cube or a wall, and minimize the cubes touching the floor. The trap is tracking individual column heights: the support rule forces a staircase shape, so only the sizes of the triangular layers matter.

## The key observation

In a corner the densest stable shape is a stack of triangular layers. A layer that is a right triangle with side `k` holds `T(k) = k(k+1)/2` cubes, and stacking layers of sides `k, k-1, ..., 1` gives a tetrahedron of `k(k+1)(k+2)/6` cubes whose floor layer holds `T(k)`. When cubes remain after the largest complete tetrahedron, the cheapest way to add capacity is to extend the floor triangle by a row: a row of `t` extra floor cubes supports a triangle above it, accommodating `t + (t-1) + ... + 1 = T(t)` cubes in total for `t` floor cubes.

## Approach

Two greedy phases, exactly as the reference:

- Start with `s = 0` cubes and layer side `k = 1`. While `s + T(k) <= n`, take the whole layer: `s += T(k); k++`. This ends with the largest tetrahedron that fits, `s = h(h+1)(h+2)/6` for `h = k-1`; initialize `ans = T(h)`, the floor count of that tetrahedron.
- Reset `k = 1` and, while `s < n`, add one floor cube at a time: `ans++; s += k; k++`. The `t`-th added floor cube contributes `t` capacity, so after `t` additions the capacity is `T(t)`; the loop stops at the smallest `t` with `T(t) >= n - s`.

```text
s = 0; k = 1
while s + k*(k+1)/2 <= n:
    s += k*(k+1)/2
    k += 1
k -= 1
ans = k*(k+1)/2
k = 1
while s < n:
    ans += 1
    s += k
    k += 1
return ans
```

Any stable arrangement can be pushed into the corner without losing cubes, and every layer must be a subset of the triangular layer below it, since a cube at height `z+1` needs a cube directly under it. Peeling layers from the top shows that with `F` floor cubes the total capacity is maximized by the staircase: writing `F = T(h) + t` with `t <= h+1` gives capacity `h(h+1)(h+2)/6 + T(t)`. The first loop maximizes `h` because it stops only once `s + T(h+1) > n`, so the remainder `r` satisfies `r < T(h+1)` and its row extension fits beside the tetrahedron. Capacity is strictly increasing in `t`, so the second loop's first stop is the minimum number of extra floor cubes, and `ans` is minimal.

## Complexity

- **Time:** `O(n^(1/3))` - the full layers number `h = O(n^(1/3))` and the partial row has `t <= h+1` cubes.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: one cube, answer 1.
- `n` exactly tetrahedral: the answer is `T(h)`, e.g. `n = 10` gives 6, as in the example.
- `n = 3` gives 3 and `n = 4` gives 3.
- `n = 10^9`: `h` is around 1817 and every intermediate value fits in a signed 32-bit integer.
- The second loop always terminates because `T(t)` grows without bound.
