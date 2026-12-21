We need the longest subsequence of `nums` with at most `k` positions where consecutive chosen values differ. It is a subsequence, not a subarray, so elements may be skipped. Enumerating subsequences is exponential, and even a greedy "take everything" fails when `k` is small; the constraint `k <= 25` and `n <= 500` are a hint that the right state is `(ending index, changes used)`.

## Approach

Let `f[i][h]` be the length of the longest good subsequence ending at index `i` using at most `h` changes. A single element is always good, so every entry starts at `1`. For a previous index `j < i`, extending a subsequence ending at `j` with `nums[i]` costs nothing when `nums[j] == nums[i]`, and costs one change otherwise (only allowed when `h > 0`). Taking the best over all `j` fills the table, and the answer is the best `f[i][k]`.

```text
n = len(nums)
f = [[1] * (k + 1) for i in 0 .. n-1]
ans = 0
for i in 0 .. n-1:
    for h in 0 .. k:
        for j in 0 .. i-1:
            if nums[j] == nums[i]:
                f[i][h] = max(f[i][h], f[j][h] + 1)
            else if h > 0:
                f[i][h] = max(f[i][h], f[j][h-1] + 1)
    ans = max(ans, f[i][k])
return ans
```

The invariant is that `f[i][h]` equals the maximum length of a good subsequence ending at `i` with at most `h` changes. Any such subsequence of length greater than one has a predecessor `j`; dropping `i` leaves a subsequence ending at `j` with at most `h` changes if the values are equal, or at most `h - 1` if they differ, so the transition can build every valid subsequence. Conversely, each transition appends a legal element to a legal subsequence, so no value in the table is unachievable. Inducting over `i` gives the invariant, and the maximum over endings is the answer. Treating `h` as "at most" (rather than exactly) is what makes `f[i][k]` capture subsequences that use fewer than `k` changes.

## Complexity

- **Time:** `O(n^2 k)` - three nested loops, about `6 * 10^6` steps at the limits.
- **Space:** `O(n k)` for the table.

## Edge cases

- `k = 0`: the answer is the highest frequency of a single value (`[1,2,3,4,5,1]` gives `2`).
- `k >= n - 1`: the whole array is good, answer `n`.
- All elements equal: answer `n` for every `k`.
- `n = 1`: answer `1`.
- Duplicates far apart: skipping the middle elements lets equal values extend without a change, which the equality transition captures.
