A mountain array needs at least three elements and one strict peak: values strictly increase up to some index `i` with `0 < i < n-1`, then strictly decrease. With `n <= 10^4`, trying every peak and verifying both sides is `O(n^2)` but still survivable; the real trap is the boundary bookkeeping of a one-pass check. Flat stretches, a peak sitting at the first or last element, and equal neighbours are all easy to let through. The reference solution sidesteps that bookkeeping by climbing from both ends simultaneously.

## The key observation

Two strict climbers starting at the ends must meet at the same index. A left pointer that only advances on strict ascent stops at the first non-ascent; a right pointer that only retreats on strict descent stops at the first non-descent. On a genuine mountain both stop exactly at the peak. The loop guards deliberately keep each pointer away from the opposite end, so a fully monotone array can never produce a meeting.

## Approach

- Return `false` immediately when the array has fewer than three elements.
- Start `i` at the left end and `j` at the right end.
- Advance `i` while `i + 1 < n - 1` and `arr[i] < arr[i + 1]` - the guard stops it at index `n-2` at the latest.
- Retreat `j` while `j - 1 > 0` and `arr[j - 1] > arr[j]` - the guard stops it at index `1` at the earliest.
- The array is a mountain exactly when `i == j`.

```text
if n < 3: return false
i, j = 0, n - 1
while i + 1 < n - 1 and arr[i] < arr[i + 1]: i += 1
while j - 1 > 0 and arr[j - 1] > arr[j]: j -= 1
return i == j
```

If `i == j == p`, the ascent loop ran through every step from `0` to `p`, so `arr[0] < ... < arr[p]`, and the descent loop ran through every step from `p` to `n-1`, so `arr[p] > ... > arr[n-1]`. The guards also guarantee `p <= n-2` and `p >= 1`, so both slopes are non-empty - a true mountain. Conversely, if the array is a mountain with peak `p`, the ascent loop advances for every index below `p` (each step is increasing and `i+1 <= p <= n-2 < n-1`) and stops at `p` because `arr[p] < arr[p+1]` is false. The descent loop is symmetric and also stops at `p`, hence `i == j`. Arrays with equal neighbours fail because both loops require strict inequalities, and monotone arrays fail because one pointer never leaves its end.

## Complexity

- **Time:** `O(n)` - the two pointers move toward each other and each index is visited at most once.
- **Space:** `O(1)` - only the two indices.

## Edge cases

- `[2,1]` or any array shorter than three: `false` by the early return.
- Strictly increasing `[0,1,2,3]`: the left pointer reaches `n-2`, the right stays at `n-1`, so `false`.
- Strictly decreasing `[3,2,1,0]`: symmetric, `false`.
- Repeated value `[3,5,5]`: the ascent stops at the first `5` and the descent never starts, `false`.
- Peak at index `1`, as in `[1,3,2]`: true; the guards still allow `i == j == 1`.
- Peak at index `n-2`: also true, by the symmetric guard.
- A single element or two elements: always `false`.
