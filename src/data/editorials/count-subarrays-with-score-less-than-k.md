A subarray's score is its sum times its length, and the task is to count the non-empty subarrays of a positive array whose score is strictly below `k`. With `n` up to $10^5$ there are about $5 \times 10^9$ subarrays, so enumerating them - even with an O(1) running sum - is far too slow. The useful structure comes from positivity: for a fixed right end, extending the subarray to the left increases both its sum and its length, so the score never decreases.

## Approach

The reference solution builds prefix sums `s`, where `s[i]` is the sum of the first `i` elements, then treats each right endpoint `i` independently. A subarray ending at `i` with length `mid` is `nums[i-mid..i-1]`, with sum `s[i] - s[i-mid]` and score `(s[i] - s[i-mid]) * mid`. Because every element is positive, that score strictly increases with `mid`, so the valid lengths for this endpoint are exactly `1..l` for some largest `l` (length 0 has score 0 and is trivially valid since `k >= 1`). A binary search for the largest valid `mid` in `[0, i]` finds `l`, and adding `l` per endpoint counts every valid subarray exactly once, since each has a unique right end. This is $O(n \log n)$; a two-pointer window that shrinks while the score is too large reaches $O(n)$, but the reference uses the binary-search form.

```text
s = prefix sums of nums, s[0] = 0
ans = 0
for i = 1 .. n:
    lo = 0, hi = i
    while lo < hi:
        mid = (lo + hi + 1) / 2      // rounds up
        if (s[i] - s[i - mid]) * mid < k:
            lo = mid
        else:
            hi = mid - 1
    ans += lo
return ans
```

The binary search keeps the invariant that `lo` is a valid length and that every length above `hi` has been ruled out. Initially `lo = 0` is valid and `hi = i` is the largest possible length. `mid` rounds up, so a valid `mid` always advances `lo` and an invalid one always lowers `hi`; the loop terminates with `lo == hi`, the largest valid length. For each endpoint, all subarrays of length `1..lo` are valid and longer ones are not, and summing over all endpoints counts each subarray once.

## Complexity

- **Time:** $O(n \log n)$ - each of the $n$ endpoints runs a binary search over at most $n$ lengths.
- **Space:** $O(n)$ for the prefix sums (the input is not modified).

## Edge cases

- `k = 1` with every `nums[i] >= 1`: no non-empty subarray qualifies, so the answer is 0; `mid = 0` stays valid, keeping the search well-defined.
- Single element: 1 if `nums[0] < k`, else 0.
- All ones: a subarray of length `l` scores `l^2`, so the search effectively finds the largest `l` with `l^2 < k`.
- The comparison is strict: a score exactly equal to `k` is excluded.
- The score can reach $10^{15}$ (sum $10^{10}$ times length $10^5$), so the accumulator and the product need 64 bits in Java, Go and C++.
- `k` larger than every score: all $n(n+1)/2$ subarrays count.
