Given an array of at most 50 integers, return the length of the longest subarray that is strictly increasing or strictly decreasing. At this size even enumerating all subarrays and checking monotonicity would pass, but the linear run-length scan is just as simple and is what the references implement. The naive trap is trying to track both directions in a single counter: at a direction change or an equal pair the two runs must reset differently, and one counter cannot represent both.

## Approach

Make two independent passes. In the increasing pass, keep `t`, the length of the current strictly increasing run ending at the previous index, and `ans`. For each adjacent pair, if the previous value is strictly smaller, extend the run (`++t`) and update the answer; otherwise restart at `t = 1`. Then reset `t` and repeat with the comparison flipped for the decreasing pass.

```text
ans = 1, t = 1
for i in 1 .. n-1:
    if nums[i-1] < nums[i]:
        t += 1
        ans = max(ans, t)
    else:
        t = 1
t = 1
for i in 1 .. n-1:
    if nums[i-1] > nums[i]:
        t += 1
        ans = max(ans, t)
    else:
        t = 1
return ans
```

In the increasing pass, after processing index `i`, `t` is the length of the longest strictly increasing subarray ending at `i`. The induction is direct: if `nums[i-1] < nums[i]`, any increasing run ending at `i` must extend the longest one ending at `i-1`, so `t+1` is maximal; otherwise no run of length two ends at `i` and `t = 1`. Taking the maximum over every ending index therefore yields the longest increasing subarray. The decreasing pass is the same argument with the inequality reversed, and the overall answer is the better of the two. Because the passes are separate, a change of direction simply resets one counter without disturbing the other.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(1)` - two counters and the answer.

## Edge cases

- A single element: both loops are skipped and the answer stays `1`.
- All elements equal: every comparison fails and the answer is `1` - strictness is respected because equality resets both counters.
- Fully increasing or fully decreasing input: the corresponding pass reaches `n`.
- A direction change like `[1, 4, 3, 3, 2]`: the increasing run stops at `4`, and the decreasing pass gives `2` (from `4, 3` or `3, 2`), matching the expected `2`.
- The array values are small (`1..50`) but nothing in the scan depends on that.
