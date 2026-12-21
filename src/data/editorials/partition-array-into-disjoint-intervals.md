Split `nums` into a non-empty contiguous `left` and non-empty `right` so that every element of `left` is at most every element of `right`, and return the smallest possible length of `left`. A valid split is guaranteed. With `n` up to `10^5`, the tempting `O(n^2)` check of every split is wasteful, and sorting destroys the contiguity that defines the problem. The subtle trap is a greedy that tracks only the running maximum of the left part: it declares a split as soon as the next element is larger, even though a later element smaller than the left maximum should have been pulled into `left`.

## The key observation

"Every element of `left` <= every element of `right`" is equivalent to `max(left) <= min(right)`. So for each candidate split after index `i-1` (left length `i`), only the prefix maximum up to `i-1` and the suffix minimum from `i` onward matter. Precomputing the suffix minima turns the scan into one comparison per split.

## Approach

Build `mi` of length `n + 1` with `mi[n] = +infinity` and `mi[i] = min(nums[i], mi[i+1])`. Then scan left to right keeping `mx = max(nums[0..i-1])`; the first `i` with `mx <= mi[i]` is the answer. The condition says nothing in the left part exceeds anything in the right part, and since the scan is increasing, the first hit is the smallest valid left.

```text
mi[n] = infinity
for i = n-1 down to 0: mi[i] = min(nums[i], mi[i+1])
mx = -infinity
for i = 1 .. n:
    mx = max(mx, nums[i-1])
    if mx <= mi[i]: return i
```

The suffix array is exact by construction, and the prefix maximum maintained during the scan is exact at each step, so `mx <= mi[i]` is precisely the validity condition for that split. The answer is minimal because all smaller splits were tested and rejected first. The sentinel `mi[n] = infinity` guarantees termination, and the promised valid split is found no later than its own position - at `i = n` the right side would be empty, which the problem's guarantee rules out.

## Complexity

- **Time:** `O(n)` - one backward pass for the suffix minima and one forward pass for the split.
- **Space:** `O(n)` for the suffix-minimum array.

## Edge cases

- `n = 2` with `nums[0] <= nums[1]`: answer `1`.
- Duplicates spanning the boundary: `[1,1,1,0,6,12]` returns `4`, because the `0` forces the boundary past all the `1`s.
- Leading maximum followed by smaller values: the prefix maximum keeps the split from being taken too early.
- All values non-negative: the reference may seed `mx = 0`; with negative values seed it with `-infinity` instead.
- Strictly descending input has no valid split, which is why the problem guarantees one exists.
