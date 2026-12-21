Given an integer array `nums` and a `target`, sort `nums` in non-decreasing order and return every index `i` where the sorted value equals `target`, in increasing order - or an empty list if the target does not occur.

With `n <= 100` and values at most `100` this is a warm-up problem, and the reference does the obvious thing. The traps are in the details, not the algorithm: the indices are positions in the sorted array, not in the original one; every duplicate of the target must be reported; and the result must stay sorted.

## Approach

The reference solution sorts `nums` in place - `nums.sort()` in Python, `Arrays.sort` in Java, `std::sort` in C++ - and then walks it once with an index, appending `i` whenever `nums[i] == target`.

```text
sort nums in non-decreasing order
ans = []
for i, v in enumerate(nums):
    if v == target:
        ans.append(i)
return ans
```

After sorting, all occurrences of `target` form one contiguous block. The scan visits indices in increasing order, so it can only produce increasing indices, and it produces every index in that block - it cannot miss an occurrence because it checks each position exactly once. If `target` is absent, nothing is appended and the empty list is returned. No deduplication is needed: positions are distinct by construction, even when the values are equal.

An alternative that exploits the small value range is counting: the answer is exactly the index range `[count of values < target, count of values <= target)`. That is $O(n + V)$ with $V \le 100$, but the reference keeps the simpler $O(n \log n)$ sort, which is more than fast enough at these sizes.

## Complexity

- **Time:** $O(n \log n)$ for the sort plus $O(n)$ for the scan.
- **Space:** $O(1)$ extra beyond the output list (the sort is in place; Python's Timsort may use $O(n)$ in the worst case for its merge buffer).

## Edge cases

- `target` not present: returns `[]`.
- Every element equal to `target`: returns `[0, 1, ..., n-1]`.
- Single-element array: `[0]` if it matches, `[]` otherwise.
- Repeated targets: each occurrence contributes its own index.
- Negative or large values: irrelevant to the approach, only comparisons are used.
