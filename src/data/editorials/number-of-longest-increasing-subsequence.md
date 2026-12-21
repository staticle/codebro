Count the strictly increasing subsequences of `nums` that have maximum length; indices must increase but values only need to be strictly larger. With `n` up to 2000, enumerating subsequences is exponential, and the standard patience-sorting LIS computes the length but not the number of index sequences - the naive trap is trying to read the count off the tails array. An $O(n^2)$ DP storing both length and count per endpoint works.

## Approach

Let `f[i]` be the LIS length ending at index `i` and `cnt[i]` the number of subsequences achieving it. Initialize both to 1. For each `i`, scan every `j < i` with `nums[j] < nums[i]`:

- if `f[j] + 1 > f[i]`, a longer subsequence is possible: set `f[i] = f[j] + 1` and `cnt[i] = cnt[j]`;
- if `f[j] + 1 == f[i]`, the predecessor's whole family contributes: `cnt[i] += cnt[j]`.

Maintain global `mx` and `ans`: after finishing `i`, if `f[i] > mx` then `mx = f[i], ans = cnt[i]`, and if `f[i] == mx` then `ans += cnt[i]`.

```text
mx = 0, ans = 0
for i in 0 .. n-1:
    f[i] = 1, cnt[i] = 1
    for j in 0 .. i-1:
        if nums[j] < nums[i]:
            if f[j] + 1 > f[i]:
                f[i] = f[j] + 1
                cnt[i] = cnt[j]
            else if f[j] + 1 == f[i]:
                cnt[i] += cnt[j]
    if f[i] > mx:
        mx = f[i], ans = cnt[i]
    else if f[i] == mx:
        ans += cnt[i]
return ans
```

By induction on `i`, `f[i]` is the maximum length of an increasing subsequence ending at `i` - either `[nums[i]]` alone or a subsequence ending at a smaller predecessor extended by `nums[i]` - and `cnt[i]` counts exactly those: every such subsequence has a unique last predecessor `j`, and the two branches partition predecessors by whether `f[j] + 1` beats or ties the current best. The global answer sums `cnt` over all endpoints whose length equals the final maximum, and every LIS has exactly one last index, so nothing is counted twice.

## Complexity

- **Time:** `O(n^2)` - the nested DP loop dominates.
- **Space:** `O(n)` for the two arrays.

## Edge cases

- All values equal: each element is a length-1 LIS, so the answer is `n`.
- Strictly increasing: exactly one LIS (the whole array), so 1.
- A single element: 1.
- Negative values: only comparisons matter.
- Duplicates never extend each other because the comparison is strict.
- The answer is guaranteed to fit in a 32-bit integer.
