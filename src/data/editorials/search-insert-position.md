The array is sorted ascending with distinct values, and we must return the index of `target` if it is present, otherwise the index where it would be inserted to keep the order - in `O(log n)`. A linear scan answers it but violates the required complexity, and even a binary search needs care about what it returns when the value is absent: it is easy to return the index of the closest element instead of the insertion point. The right target is the first index whose value is `>= target`.

## The key observation

Because the values are distinct, there is exactly one index `p = lower_bound(target)`:

- If `nums[p] == target`, then `p` is the position of `target`.
- Otherwise `nums[p] > target` (or `p == n`), and `p` is exactly where `target` must be inserted: all values before `p` are smaller, all from `p` on are larger.

So both cases collapse into one answer: return `p`.

## Approach

Run the half-open binary search for `lower_bound`, keeping `[l, r)` as the range that contains the answer:

```text
l = 0
r = n
while l < r:
    mid = (l + r) >> 1
    if nums[mid] >= target:
        r = mid
    else:
        l = mid + 1
return l
```

Each probe compares to `target` only. When `nums[mid] >= target`, `mid` is a candidate, so the answer cannot be to its right: `r = mid`. Otherwise everything up to and including `mid` is too small: `l = mid + 1`.

Invariant: all indices `< l` hold values `< target`, all indices `>= r` hold values `>= target`. Initially `[l, r) = [0, n)` and both statements are vacuous. Each iteration preserves it by the branch taken, and the range strictly shrinks, so the loop terminates with `l == r` at the unique boundary. That boundary is the position of `target` when it exists (distinct values) and the insertion point otherwise.

## Complexity

- **Time:** `O(log n)` - the range halves on every iteration.
- **Space:** `O(1)`.

## Edge cases

- `target` smaller than every element: `l` stays `0`.
- `target` larger than every element: `l` reaches `n`, the append position.
- Single element equal to `target`: returns `0`.
- Single element greater: returns `0`; smaller: returns `1`.
- Duplicates would not break the lower bound, but the statement guarantees distinct values, which is what makes it also the exact index.
