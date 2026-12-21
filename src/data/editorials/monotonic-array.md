An array is monotonic when it never changes direction: it is either non-decreasing everywhere or non-increasing everywhere. With $n$ up to $10^5$, the naive trap is checking every pair $i \le j$ - that is $O(n^2)$ comparisons - or assuming "monotonic" means strictly monotonic and rejecting inputs like `[1,2,2,3]`. The definition uses `<=` and `>=`, so equal neighbors are compatible with both directions.

## The key observation

A sequence is non-decreasing iff it contains no strict decrease, and non-increasing iff it contains no strict increase. So it is enough to scan adjacent pairs once and record whether any strict increase and any strict decrease have been seen. If both flags are ever set, the array can be neither, and we can answer immediately.

## Approach

- Keep two booleans, `asc` and `desc`, both false.
- Walk `i` from 1 to `n - 1`, comparing `nums[i-1]` with `nums[i]`.
- If the pair is strictly increasing, set `asc`; if strictly decreasing, set `desc`.
- After each pair, if both are set, return `false`.
- Return `true` if the scan finishes.

```text
asc = false
desc = false
for i in 1 .. n-1:
    if nums[i-1] < nums[i]: asc = true
    else if nums[i-1] > nums[i]: desc = true
    if asc and desc: return false
return true
```

The invariant after processing index `i` is that `asc` is true exactly when some strict increase occurs in `nums[0..i]`, and `desc` likewise for a strict decrease. If both are true, no single direction can describe the array: a non-decreasing array has no strict decrease, and a non-increasing one has no strict increase. If the loop ends with at most one flag set, the array is non-decreasing (no decrease seen), non-increasing (no increase seen), or constant - monotonic in every case. The reference Python solution expresses the same test by checking `all(a <= b)` and `all(a >= b)` over adjacent pairs, while the Java and C++ solutions use the two-flag scan.

## Complexity

- **Time:** `O(n)` - one pass over adjacent pairs.
- **Space:** `O(1)` - two booleans.

## Edge cases

- A single element is trivially monotonic.
- All-equal arrays are both non-decreasing and non-increasing.
- Duplicates never set a flag because only strict comparisons do.
- `[1,3,2]` sets both flags and returns `false`.
- Values fit comfortably in a 32-bit integer given the constraints.
