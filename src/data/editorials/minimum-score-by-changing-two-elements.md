The score of an array is the sum of its high score (maximum pairwise absolute difference, i.e. `max - min`) and its low score (minimum pairwise absolute difference). We may change exactly two elements to arbitrary integers and want the smallest possible score. With up to 10^5 elements, trying which two indices to change is `O(n^3)`; sorting first is the key.

## The key observation

After changing two elements we can always make the low score `0`: set one changed element equal to the other. Since `n >= 3`, at least one element survives, and the changed values can be chosen inside the surviving range without increasing it. So the task reduces to minimizing the high score, which is the range of the `n-2` untouched elements. Only removals at the extremes can shrink a range, leaving just three cases: drop the two smallest, drop the two largest, or drop one of each.

## Approach

- Sort `nums`.
- Candidate ranges: `nums[n-3] - nums[0]`, `nums[n-2] - nums[1]`, `nums[n-1] - nums[2]`.
- Return the minimum of the three.

```text
sort nums
return min(nums[n-3] - nums[0],
           nums[n-2] - nums[1],
           nums[n-1] - nums[2])
```

Changing two indices leaves a set `R` of `n-2` original values, and the changed values can be made equal to each other inside `[min R, max R]`, so the final score equals `max R - min R`. Let `i` be the smallest surviving index and `j` the largest. Since only two elements are removed, `i + (n-1-j) <= 2`, hence `j - i >= n-3` and `i <= j-(n-3)`. By sortedness, `nums[j] - nums[i] >= nums[j] - nums[j-(n-3)]`, and this last value is one of the three candidates depending on `j`. Every removal choice is therefore dominated by a candidate, while each candidate is achieved by deleting exactly that pair of ends. Taking the minimum is exact.

## Complexity

- **Time:** `O(n log n)` for sorting.
- **Space:** `O(1)` extra (in-place sort), or `O(log n)` stack.

## Edge cases

- `n = 3`: all three candidates are `0`, since the single survivor is repeated by both changed elements.
- Duplicates: differences can be `0`.
- An already constant array: answer `0`.
- Values up to `10^9`: differences still fit a 32-bit signed integer.
- Exactly two elements are changed, so with `n = 3` one original element is still fixed.
- The changed values may equal existing elements; nothing forbids duplicates.
