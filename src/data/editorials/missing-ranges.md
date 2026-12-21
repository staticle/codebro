Given the inclusive interval `[lower, upper]` and a sorted unique array `nums` whose values all lie inside it, return the shortest sorted list of ranges that covers exactly the values missing from `nums`. Coordinates reach $10^9$ but `nums` has at most 100 entries, so the answer is a few ranges around the present values - there is no need to enumerate numbers.

The traps are off-by-one and boundaries. A gap between present values `a` and `b` is empty when `b - a == 1`, is the single number `a + 1` when `b - a == 2`, and is `[a + 1, b - 1]` otherwise. The prefix before `nums[0]` and the suffix after `nums[-1]` are easy to forget, and the empty array is its own case.

## Approach

Handle the empty array first: the whole interval is missing, return `[[lower, upper]]`. Otherwise emit, in order:

- The prefix `[lower, nums[0] - 1]` if `nums[0] > lower`.
- For each consecutive pair `(a, b)`, the range `[a + 1, b - 1]` if `b - a > 1`.
- The suffix `[nums[-1] + 1, upper]` if `nums[-1] < upper`.

```text
if nums is empty:
    return [[lower, upper]]
ans = []
if nums[0] > lower:
    ans.append([lower, nums[0] - 1])
for each consecutive pair (a, b) in nums:
    if b - a > 1:
        ans.append([a + 1, b - 1])
if nums[-1] < upper:
    ans.append([nums[-1] + 1, upper])
return ans
```

An equivalent formulation inserts sentinels `lower - 1` and `upper + 1` and runs only the pairwise loop; the reference spells the two boundaries out instead.

Correctness: the present values split `[lower, upper]` into the prefix, the gaps between consecutive values, and the suffix, and every missing number is in exactly one of these regions. A region contains no present value, so its missing numbers form one contiguous run and one range covers it; conversely each emitted range lies entirely inside such a region, so no present value is covered. Because `nums` is sorted and unique, the regions appear in order and are separated by at least one present value, so the output is sorted and no two ranges can be merged - it is the shortest cover.

## Complexity

- **Time:** `O(n)` - one pass over `nums`.
- **Space:** `O(1)` extra beyond the output.

## Edge cases

- Empty `nums`: returns the whole `[lower, upper]`.
- `nums` covers the whole interval: returns `[]`.
- `lower == upper` and the value is absent: `[[lower, upper]]`, a single number.
- A gap of exactly one missing number: `[a + 1, a + 1]`, not an empty range.
- Present values equal to `lower` or `upper`: the corresponding prefix or suffix is skipped.
- Adjacent present values: no range emitted for that pair.
