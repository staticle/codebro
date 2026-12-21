An array is special when every pair of adjacent elements has different parity - one even, one odd. The array has at most 100 elements, so there is no performance puzzle here; the trap is conceptual. Comparing neighboring *values* (`nums[i] != nums[i-1]`) is wrong: `[2, 4]` has distinct values but both are even, so it is not special. Sorting is equally wrong, because the property is about the original adjacency, not about any reordering. The property also says nothing about non-adjacent elements: `[1, 2, 3]` is not special even though `1` and `3` share parity, because `2` and `3` do.

## Approach

Walk the array once and compare `nums[i] % 2` with `nums[i-1] % 2` for every `i` from `1` to `n-1`. If any pair matches, return `false` immediately; if the loop finishes, every adjacent pair alternates and the answer is `true`.

```text
for i in 1..n-1:
    if nums[i] % 2 == nums[i-1] % 2:
        return false
return true
```

The invariant is simple: after examining index `i`, every adjacent pair among `nums[0..i]` has been checked and all of them alternate. Therefore an early `false` is justified by a concrete violating pair, and falling out of the loop means the whole array is special. An array of length one has no adjacent pairs, so the loop body never runs and the result is `true` - the property holds vacuously.

## Complexity

- **Time:** `O(n)` - one parity comparison per adjacent pair, with early exit.
- **Space:** `O(1)` - no auxiliary structures.

## Edge cases

- Length `1`: vacuously special.
- `[2, 3]`: different parity, special.
- `[2, 4]`: same parity despite different values, not special.
- `[1, 1]`: identical odd values, not special.
- `[1, 2, 3, 4]`: alternating parity, special.
- `[4, 3, 1, 6]`: `3` and `1` are both odd, not special.
- Even and odd are the only two parities, so a single pass fully decides the property.
