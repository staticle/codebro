`nums` holds `2n` values laid out as `x1..xn, y1..yn`, and we must return `x1,y1,x2,y2,...,xn,yn`. The interleaving is deterministic - despite the name, nothing is random - and `n <= 500` makes a linear solution the obvious target. The naive traps are reading "shuffle" as a random permutation, sorting (which destroys the original order), or interleaving in place with repeated insertion shifts, which costs `O(n^2)`.

## Approach

Split the array at `n` and write both halves into a fresh result, alternating:

1. Allocate `ans` of length `2n`.
2. For each `i` in `0..n-1`, write `nums[i]` to position `2i` and `nums[n+i]` to position `2i+1`.
3. Return `ans`.

```text
shuffle(nums, n):
    ans = new array of size 2*n
    for i = 0 .. n-1:
        ans[2*i]     = nums[i]
        ans[2*i + 1] = nums[n + i]
    return ans
```

The mapping `i -> {2i, 2i+1}` is a bijection from `0..n-1` onto `0..2n-1`, so every output position is written exactly once. Position `2i` receives `x(i+1)` and position `2i+1` receives `y(i+1)`, which is exactly the requested order, and no element is dropped or duplicated. The two halves never collide in the output - the first fills even positions, the second odd ones - so no write clobbers a value that is read later; that is why the fresh array is trivially safe.

## Complexity

- **Time:** `O(n)` - one pass over half the array, writing two values per step.
- **Space:** `O(n)` for the answer, with the input left untouched. An in-place variant exists using cycle following, but it is not worth the extra complexity here.

## Edge cases

- `n = 1`: returns `[x1, y1]`, i.e. the input unchanged.
- Duplicate values, including `x_i == y_j`: elements are copied by position, not matched by value, so duplicates are harmless.
- `n = 500`: 1000 elements, trivial.
- The constraint values are positive, but the code never inspects them.
