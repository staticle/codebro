Given a sorted array of unique integers, return the smallest sorted list of ranges that cover exactly the array's values, formatting a range as `"a"` when `a == b` and `"a->b"` otherwise. The array length is at most 20, but the values span the full 32-bit integer range, so nothing may be indexed or allocated by value. The naive traps are forgetting the final run after the loop, emitting `"x->x"` for a singleton, and assuming the numbers are dense (they need not be).

## Approach

The reference solution uses two pointers. `i` marks the start of the current run. `j` starts at `i` and advances while the next value is exactly one more than the current one: `j + 1 < n and nums[j + 1] == nums[j] + 1`. When `j` can no longer advance, the run is `nums[i] .. nums[j]`; format it and set `i = j + 1` to begin the next run. Continue until `i` reaches the end.

```text
i = 0
ans = []
while i < n:
    j = i
    while j + 1 < n and nums[j + 1] == nums[j] + 1:
        j += 1
    if i == j: ans.append(str(nums[i]))
    else: ans.append(str(nums[i]) + "->" + str(nums[j]))
    i = j + 1
return ans
```

Why is this exact? Because the array is sorted and unique, consecutive values in a run differ by exactly one, and the first gap (a difference of at least two) ends the run. Thus the runs are exactly the maximal blocks of consecutive integers, they partition the array, and no range contains an integer outside the array - every integer between two endpoints is present by consecutiveness. Emitting one range per run gives the smallest possible number of ranges, and the formatting rule matches the specification. The `j + 1 < n` guard is checked before `nums[j] + 1` is evaluated, so the addition never overflows at `INT_MAX` (which can only be the last element).

## Complexity

- **Time:** $O(n)$ - `j` only moves forward and `i` jumps past each finished run, so each element is touched a constant number of times.
- **Space:** $O(1)$ extra beyond the output list.

## Edge cases

- Empty array: the outer loop never runs, returning `[]`.
- Single element: one run of length one, formatted without the arrow.
- Two adjacent values: one run `"a->b"`.
- A gap of exactly two: two separate runs.
- Negative values, including `INT_MIN`: ordinary integer comparison handles them.
- A run reaching `INT_MAX`: guarded by the bounds check before adding one.
