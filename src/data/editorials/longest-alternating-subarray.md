An alternating subarray must have length greater than 1, start with a rise of exactly 1, then alternate differences -1, +1, -1, ... With `n <= 100`, the reference simply tries every start and extends greedily. The trap is the usual meaning of "alternating": flipping parity or having absolute differences of 1 is not enough - the differences are exactly +1, -1, +1, ... in that order.

## Approach

For each start `i`, keep `k = 1` (the difference the next pair must have) and `j = i`. Extend while `j + 1 < n` and `nums[j+1] - nums[j] == k`, flipping `k` after each success. The run length is `j - i + 1`; record it when it exceeds 1. The answer starts at `-1` for the no-run case.

```text
ans = -1
for i in 0..n-1:
    k = 1, j = i
    while j + 1 < n and nums[j+1] - nums[j] == k:
        j += 1
        k = -k
    if j - i + 1 > 1:
        ans = max(ans, j - i + 1)
return ans
```

Starting at `i`, the differences of any alternating subarray are forced: the first must be +1, the next -1, and so on. Hence there is at most one maximal alternating run from each `i` - exactly the one the greedy loop builds, since it stops at the first pair that fails the required difference. Every alternating subarray starting at `i` is a prefix of that run, so none can be longer. Lengths of 1 are excluded because the definition requires `m > 1`, and `-1` is returned when no run of length at least 2 exists.

## Complexity

- **Time:** $O(n^2)$ - each start extends at most `n` positions.
- **Space:** $O(1)$.

## Edge cases

- `[1, 1]`: returns `-1` - the difference is 0.
- `[1, 2]`: returns `2`.
- `[4, 5, 6]`: returns `2` - after a +1 rise the next difference must be -1.
- `[2, 3, 4, 3, 4]`: returns `4`, the run `3, 4, 3, 4`.
- The longest run need not start at index 0.
- No pair with difference 1 anywhere: returns `-1`.
