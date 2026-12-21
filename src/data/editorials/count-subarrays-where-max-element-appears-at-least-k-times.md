The task counts subarrays in which the maximum element of the whole array, call it `mx`, occurs at least `k` times. With `n` up to `10^5`, enumerating subarrays is `O(n^2)` and checking each one naively is worse, so the naive trap is recomputing maxima per subarray. The useful reframing is that a subarray qualifies exactly when it contains `k` copies of `mx` - no other element matters.

## Approach

Slide a window with two pointers. For each left end `i`, advance `j` until `nums[i..j-1]` holds `k` copies of `mx`. At that point `j-1` is the smallest valid right end, and every larger end is valid too, giving `n - j + 1` subarrays that start at `i`. Then drop `nums[i]` from the count and move `i` forward, keeping `j` where it is: the window only ever grows to the right, so the total work is linear. If the count never reaches `k`, the remaining left ends cannot be extended enough either, so stop.

```text
mx = max(nums)
n = len(nums)
ans = 0; cnt = 0; j = 0
for i, x in enumerate(nums):
    while j < n and cnt < k:
        if nums[j] == mx: cnt += 1
        j += 1
    if cnt < k:
        break
    ans += n - j + 1
    if x == mx: cnt -= 1
return ans
```

The invariant at the start of iteration `i` is that `cnt` counts copies of `mx` in `nums[i..j-1]` and `j` is as small as possible for that left end (or the count is still below `k` after reaching the array end). Minimality means the k-th copy sits at `j-1`, so a subarray starting at `i` qualifies iff its right end is at least `j-1`; there are exactly `n-(j-1) = n-j+1` such ends. Every qualifying subarray has a unique left end, so summing over `i` counts each once. Removing `nums[i]` before incrementing `i` restores the invariant.

## Complexity

- **Time:** `O(n)` - `j` advances at most `n` times in total and `i` runs once over the array.
- **Space:** `O(1)`.

## Edge cases

- `k` larger than the total number of copies of `mx`: answer 0.
- `k = 1`: every subarray containing `mx`.
- All elements equal: every subarray qualifies, so the answer is `n(n+1)/2` when `k <= n`.
- Single element with `k = 1`: 1.
- The answer can reach about `5 * 10^9` for `n = 10^5`, so C++ and Java need 64-bit integers; JavaScript numbers stay exact below `2^53`.
