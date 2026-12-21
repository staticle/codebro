Flip any window of three consecutive bits; reach all ones or report -1. With `n <= 10^5`, the trap is BFS or DP over `2^n` states, or enumerating subsets of windows - but flips commute and each window is its own inverse, so only the parity of each window's use matters.

## Approach

Scan left to right. When `nums[i] == 0`, the window starting at `i` is the only one that can still fix it: windows starting at `i-2` or `i-1` would also re-flip positions before `i`, which are already settled. So flip `i+1` and `i+2` (position `i` becomes 1 and is never revisited), count the operation, and if `i+2` is out of bounds return -1. The reference mutates `nums` in place.

```text
ans = 0
for i in 0 .. n-1:
    if nums[i] == 0:
        if i + 2 >= n: return -1
        nums[i+1] ^= 1
        nums[i+2] ^= 1
        ans += 1
return ans
```

The invariant after processing index `i` is that `nums[0..i]` is all ones and no future window starts at or before `i`. When `nums[i]` is 0, any solution must flip the window at `i` an odd number of times: windows starting later don't touch `i`, and windows starting earlier would break the settled prefix. Flipping it once is optimal. When it is 1, flipping the window at `i` is unnecessary and would have to be undone. Since each index is decided exactly once, the greedy count is the unique minimum, and running off the end means the last positions cannot be fixed.

## Complexity

- **Time:** `O(n)` - each index is visited once and each flip is `O(1)`.
- **Space:** `O(1)` beyond the input array.

## Edge cases

- Already all ones: 0 operations.
- `[0,1,1,1]`: flipping at 0 leaves `[1,0,0,1]`, and index 1 is 0 with only one slot left, so -1.
- `n = 3`: a single window; `[0,0,0]` returns 1, while `[0,1,1]` returns -1 because the flip leaves `[1,0,0]` with no room to fix index 1.
- Flips can create zeros later in the array; the scan still handles them because it only moves right.
- A zero in the last two positions at any point is fatal, since no window can cover it without touching the prefix.
