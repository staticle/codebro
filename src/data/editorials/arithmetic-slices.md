Count the contiguous subarrays of length at least 3 whose consecutive differences are all equal. The array can be up to 5000 long, so checking every subarray - `O(n^2)` or worse - is wasteful but not fatal; the interesting observation is that the count is local. The naive traps are counting length-2 windows (they are trivially arithmetic), double-counting extensions of the same run, and resetting the run counter when the difference changes without resetting the stored difference.

## Approach

Scan adjacent pairs once, keeping `d`, the last difference, and `cnt`, the number of arithmetic slices ending at the current position:

- If the new difference equals `d`, the current run extends: `cnt += 1`.
- Otherwise start a new run: `d = new difference`, `cnt = 0`.
- Add `cnt` to the answer after every pair.

```text
ans = 0; cnt = 0; d = 3000
for (a, b) in adjacent pairs of nums:
    if b - a == d:
        cnt += 1
    else:
        d = b - a
        cnt = 0
    ans += cnt
return ans
```

The sentinel `d = 3000` is chosen because values lie in `[-1000, 1000]`, so every real difference is in `[-2000, 2000]`; the first pair therefore always starts a fresh run with `cnt = 0`.

The invariant is that after processing the pair ending at index `i`, `cnt` is exactly the number of arithmetic slices that end at `i`: if the difference continues, each slice ending at `i - 1` can be extended by one element, and the new length-3 slice is added, giving `cnt_old + 1`; if it breaks, no slice of length 3 or more can end at `i` with the old difference, so the count starts over. Summing `cnt` over all positions counts every slice exactly once, by its right endpoint.

## Complexity

- **Time:** `O(n)` - one pass over the pairs.
- **Space:** `O(1)` - three scalars.

## Edge cases

- `nums = [1]` or any array shorter than 3: no slice is ever counted, returns `0`.
- `nums = [1, 2, 3]`: one slice, returns `1`.
- `nums = [1, 2, 3, 4]`: `[1,2,3]`, `[2,3,4]` and `[1,2,3,4]`, returns `3`.
- All equal, e.g. `[7, 7, 7, 7]`: difference 0 is still a difference; returns `3`.
- Negative steps such as `[3, -1, -5, -9]`: the sentinel is outside the possible range, so the first pair resets correctly.
