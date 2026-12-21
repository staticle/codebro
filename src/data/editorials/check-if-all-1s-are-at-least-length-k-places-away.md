Given a binary array and an integer `k`, decide whether every two `1`s are at least `k` places apart - meaning at least `k` elements strictly between them, an index distance of `k + 1` or more. The naive trap is the off-by-one: testing `i - j >= k` instead of `i - j > k` accepts `[1, 0, 1]` for `k = 2`, even though only one element separates the ones. It is also unnecessary to check all pairs: if consecutive `1`s are far enough apart, every other pair is at least as far.

## Approach

Track `j`, the index of the previous `1`, initialized to a sentinel that lets the first `1` pass: `j = -(k + 1)` (or negative infinity). Scan `i` from left to right. When `nums[i] == 1`, compare the number of elements between the ones, `i - j - 1`, with `k`: return false if it is smaller, otherwise set `j = i`. If the scan completes, return true.

```text
j = -(k + 1)
for i in 0 .. len(nums) - 1:
    if nums[i] == 1:
        if i - j - 1 < k:
            return false
        j = i
return true
```

`j` is always the index of the last seen `1`, so `i - j - 1` is exactly the count of elements between consecutive ones. The sentinel makes the first check pass: `i - (-(k + 1)) - 1 = i + k >= k`. If any consecutive pair is too close, the scan rejects it. If none is, any non-consecutive pair spans at least two consecutive gaps and is therefore even farther apart, so all pairs satisfy the condition.

## Complexity

- **Time:** `O(n)` - one pass over the array.
- **Space:** `O(1)` - a single index.

## Edge cases

- `k = 0`: always true; `i - j - 1 < 0` can never hold.
- No `1`s, or exactly one `1`: true.
- `[1, 0, 1]`, `k = 2`: one element between, false.
- `[1, 0, 0, 1]`, `k = 2`: two between, true.
- `k` larger than the distance between any two ones: false as soon as a second `1` is seen.
- All ones, `k = 0`: true; with `k = 1` it fails at the second element.
- `k` up to `nums.length`: the constraint allows it, and the sentinel still works.
