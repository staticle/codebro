Given an array of length up to 2000, decide whether there are indices $i < j < k$, strictly separated with at least one element between neighbors, such that the four subarrays around them - before $i$, between $i$ and $j$, between $j$ and $k$, after $k$ - all have the same sum. Trying all triples is $O(n^3)$, which is too slow at this size. The naive traps are exactly that cubic enumeration, and forgetting that the four pieces must each be non-empty, which shifts every index range by one.

## Approach

Build prefix sums `s` where `s[t] = nums[0] + ... + nums[t - 1]`, so the sum of `nums[l..r]` is `s[r + 1] - s[l]`. For the split points the four sums become:

- left: `s[i]`
- middle-left: `s[j] - s[i + 1]`
- middle-right: `s[k] - s[j + 1]`
- right: `s[n] - s[k + 1]`

Fix the middle split `j`. First loop over every legal `i` and record `s[i]` in a set whenever `s[i] == s[j] - s[i + 1]`, i.e. the first two sums match. Then loop over every legal `k` and check whether the last two sums match and their common value is in the set; if so, the triple exists.

```text
s[0] = 0
for t in 0 .. n - 1: s[t + 1] = s[t] + nums[t]
for j in 3 .. n - 4:
    seen = set()
    for i in 1 .. j - 2:
        if s[i] == s[j] - s[i + 1]:
            seen.add(s[i])
    for k in j + 2 .. n - 2:
        if s[n] - s[k + 1] == s[k] - s[j + 1] and s[n] - s[k + 1] in seen:
            return true
return false
```

The ranges follow from the strict inequalities: `i >= 1`, `i + 1 <= j - 1`, `j + 1 <= k - 1` and `k <= n - 2`. The `j` loop needs `j + 2 <= n - 2`, hence `j <= n - 4`.

For a fixed `j`, `seen` contains exactly the values `v` for which some `i` makes the first two sums equal to `v`. A `k` passes when the last two sums are equal to some `v` and `v` is in `seen`, so there is an `i` making all four equal. Every valid triple has a `j` and `k` that the loops reach, so the function returns true exactly when a triple exists.

## Complexity

- **Time:** `O(n^2)` - for each of `O(n)` values of `j`, the two inner loops together scan `O(n)` indices.
- **Space:** `O(n)` - the prefix array and the set of at most `n` values.

## Edge cases

- `n < 7`: no legal triple, both loops are empty, returns false.
- Negative numbers: prefix sums handle them; only equality is compared.
- All zeros with `n >= 7`: every split qualifies, returns true.
- Duplicate candidate sums: the set deduplicates them without changing the answer.
- The last subarray must be non-empty, which is why `k` stops at `n - 2`.
