The input may contain duplicates, and we must return every distinct subset of it - the power set of the multiset, without repeated subsets, in any order. The naive trap is to generate all $2^n$ subsets and deduplicate them in a set: correct, but it wastes work and needs a hashable canonical form for each subset. A subtler trap is to skip duplicates carelessly, which either loses legitimate subsets like `[2, 2]` or still emits duplicates.

Sorting first makes equal values adjacent, so each duplicate becomes a contiguous run that the recursion can handle deliberately.

## Approach

After `nums.sort()`, run a depth-first search over indices with a current subset `t`:

- If `i` has reached the end, record a copy of `t`.
- Otherwise include `nums[i]`, recurse from `i + 1`, then remove it.
- In the exclusion branch, skip every following element equal to the one just removed, and recurse from the first different index.

The include branch may take another copy of the same value on a later level; the exclusion branch takes none of that value at all. That asymmetry is what prevents duplicate subsets while keeping `[2, 2]`.

```text
sort(nums)
ans = []; t = []
dfs(i):
    if i == len(nums):
        ans.append(copy(t)); return
    t.append(nums[i]); dfs(i + 1); x = t.pop()
    while i + 1 < len(nums) and nums[i + 1] == x:
        i += 1
    dfs(i + 1)
dfs(0)
return ans
```

Why it is correct: after sorting, a subset is fully determined by how many copies of each distinct value it contains. Consider a run of equal values. The recursion either takes a copy - staying at the next index, so it may take more - or declines, in which case it jumps past the entire run and can never take that value again on this path. Thus each path realizes exactly one count vector, and every count vector has exactly one path: take `c` copies one at a time, then decline the rest. The include/exclude decisions are exhaustive, so no subset is missed, and the one-path-per-subset argument shows none is repeated. Recording at the leaves yields each subset once, with the empty subset produced by declining everything.

## Complexity

- **Time:** `O(n * 2^n)` worst case (all distinct), since there are up to $2^n$ subsets and each copy costs `O(n)`; duplicates reduce the number of leaves.
- **Space:** `O(n)` recursion depth and current subset, plus the output.

## Edge cases

- A single element: returns `[]` and `[value]`.
- All elements equal, e.g. `[2, 2]`: returns `[]`, `[2]`, `[2, 2]` - not the duplicate `[2]` twice.
- Negative values: sorting puts them first; the logic is value-agnostic.
- The empty subset is always present.
