Only increments are allowed, and every value must end up distinct. We want the minimum total increment over an array of up to `10^5` values in `[0, 10^5]`. The naive trap is simulating moves: repeatedly bumping a duplicate and re-checking a set costs `O(answer)` moves, which can be quadratic in spirit, and counting frequencies alone misses chains - three copies of `1` need `0 + 1 + 2` moves, not one each. The reference sorts and assigns each element the smallest value still available.

## The key observation

After sorting, element `i` can only be raised, never lowered, so its final value is at least `x_i`. Distinctness plus sorted order means the final values can be assumed nondecreasing, so the `i`-th one must also exceed the previous assigned value. The smallest feasible value is therefore `max(x_i, prev + 1)`, and taking the smallest possible value can never hurt a later element - it leaves more room above.

## Approach

- Sort `nums`.
- Keep `y = -1`, the last assigned value.
- For each `x` in sorted order, set `y = max(y + 1, x)` and add `y - x` to the answer.
- Return the answer.

```text
sort(nums)
ans, y = 0, -1
for x in nums:
    y = max(y + 1, x)
    ans += y - x
return ans
```

The greedy assignment is valid: each `y` is at least `x` (so it is reachable by increments) and strictly greater than the previous `y` (so all values are distinct). For optimality, consider any feasible solution and sort its final values `a_1 < ... < a_n`; pair them with the sorted inputs. One can show `a_i >= x_i`: if `a_i < x_i`, the `i` smallest finals are all below `x_i`, while the `n-i+1` inputs from `x_i` upward are all at least `x_i`, so those `i` small values could serve at most the `i-1` smaller inputs - impossible when every input needs its own distinct final value. Then `a_i >= max(x_i, a_{i-1} + 1)`, and induction gives `a_i >= y_i` for the greedy values. Hence any solution costs at least `sum(y_i - x_i)`, which the greedy achieves.

## Complexity

- **Time:** `O(n log n)` for sorting plus `O(n)` for the sweep.
- **Space:** `O(1)` auxiliary beyond the sort (the array is reordered in place).

## Edge cases

- Already unique `[1,2,3]`: every `y` equals `x`, answer `0`.
- All equal `[1,1,1]`: assigns `1, 2, 3`, answer `3`.
- A run followed by a gap `[1,2,2]`: assigns `1, 2, 3`, answer `1`.
- Single element: answer `0`.
- Large values `[10^5, 10^5]`: the second becomes `10^5 + 1`, which is fine - final values may exceed the input bound.
- Duplicates before a large unique value `[1,1,100]`: assigns `1, 2, 100`, answer `1`.
