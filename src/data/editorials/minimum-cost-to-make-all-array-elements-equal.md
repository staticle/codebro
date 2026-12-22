We can paint a prefix or a suffix with the value currently sitting at an interior index, paying the number of painted positions times that value, and we want every element equal. With `n` up to `10^5` and values up to `10^9`, searching over operation sequences is hopeless. The useful structure is that an operation never changes its own center, so an optimal plan keeps one block of equal values and paints outward from it.

## The key observation

Let `x` be the final common value. Indices that are never painted keep their original value, so they must already equal `x`, and the never-painted set is contiguous - it is the complement of a union of prefixes and suffixes. Every painted index costs at least `x`: its last paint is done by an operation whose center holds `x`, and such an operation costs `x` per painted position. Hence a plan leaving `[L, R]` untouched costs at least `x * (L + n - R - 1)`, which is at least the candidate `x * (l + n - r - 1)` of the maximal run `[l, r]` of `x` containing that block. Conversely, any run can be expanded for exactly that much: one prefix operation at `l` and one suffix operation at `r`.

## Approach

Scan the array into maximal runs `[l, r]` of equal values. A run can be the anchor only if it has something to its left or right to paint: `r > 0` makes a suffix operation at `r` legal, and `l < n - 1` makes a prefix operation at `l` legal. For each such run, take `(l + n - r - 1) * nums[r]` and keep the minimum.

```text
ans = infinity
l = 0
for r in 0..n-1:
    if r == n-1 or nums[r] != nums[r+1]:
        if r > 0 and l < n-1:
            ans = min(ans, (l + n - r - 1) * nums[r])
        l = r + 1
return ans
```

The run scan groups exactly the equal consecutive values, and the guard reproduces the reachability conditions: a run consisting only of index `0` cannot be spread right (no suffix operation exists at `0`), and a run consisting only of index `n-1` cannot be spread left. The lower-bound argument above shows no plan beats the best run candidate, and each candidate is constructively achievable, so the minimum is exact.

## Complexity

- **Time:** `O(n)` - one pass over the array.
- **Space:** `O(1)` extra.

## Edge cases

- Already all equal: the single run spans the array, candidate `0`.
- `[1, 2, 3]`: only the middle run qualifies, `(1 + 1) * 2 = 4`.
- `[2, 1, 2]`: the `1` run gives `(1 + 1) * 1 = 2`.
- `[5, 1, 5]`: `2`.
- Boundary singletons are skipped, but longer boundary runs are not: `[1, 1, 2]` uses the run `[0, 1]` and costs `1`.
- Costs reach `n * max(nums) ≈ 10^14`, so accumulate in 64-bit.
