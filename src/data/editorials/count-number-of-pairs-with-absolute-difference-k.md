Count index pairs `i < j` with `|nums[i] - nums[j]| == k`. With `n` at most 200 there are under 20,000 pairs, so the reference simply checks them all - the constraint is small enough that the quadratic scan is the intended solution and the most direct expression of the definition. The traps are not about performance but about meaning: counting each pair twice by scanning both orders, deduplicating values (which loses pairs between equal elements at different indices), or mishandling `k = 0`, where the qualifying pairs are equal values.

## Approach

1. Start `ans = 0`.
2. For every `i`, scan every `j > i` and increment `ans` when `abs(nums[i] - nums[j]) == k`.
3. Return `ans`.

```text
ans = 0
for i in 0 .. n - 1:
    for j in i + 1 .. n - 1:
        if abs(nums[i] - nums[j]) == k:
            ans += 1
return ans
```

The loops visit every unordered index pair exactly once, because `j` starts at `i + 1`; the condition is literally the definition of a qualifying pair. So `ans` counts exactly the pairs the problem asks for, with duplicates counted per index, not per value. In `[1,2,2,1]` with `k = 1`, for instance, each of the two 1s pairs with each of the two 2s, giving 4. Because values are at most 100, a frequency map would also solve it in `O(n)`, charging each pair to its later element, but with these constraints the double loop is the reference and needs no such machinery.

## Complexity

- **Time:** `O(n^2)` - at most `n(n-1)/2 = 19,900` comparisons for `n = 200`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `k = 0` with duplicates: `[1,1,1]` gives 3 pairs (one per pair of equal elements).
- `k = 0` with all values distinct: 0.
- `k` larger than `max(nums) - min(nums)`: 0.
- Repeated values: `[1,2,2,1]`, `k = 1` gives 4, not 2 - pairs are between indices.
- `n = 1`: the inner loop never runs, answer 0.
- `k >= 1` by the constraints, so equal values never qualify here; the `k = 0` reasoning above applies to variants that allow it.
