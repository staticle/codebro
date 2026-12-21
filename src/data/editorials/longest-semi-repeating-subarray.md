A subarray is semi-repeating when at most `k` of its values repeat, meaning at most `k` distinct values appear more than once inside it. Return the length of the longest semi-repeating subarray, with `n` up to $10^5$ and values up to $10^5$. Recounting frequencies for every window is the $O(n^2)$ trap, and misreading the budget as a count of repeated occurrences rather than distinct values also fails: for `[1, 1, 1, 1, 1]` with `k = 4` the answer is `5`, because only one distinct value repeats.

## Approach

- Keep a hash map `cnt` of value multiplicities inside the window, and `cur` = the number of values whose multiplicity is at least `2`.
- Extend the right edge: increment `cnt[x]`, and when it hits exactly `2`, increment `cur` - that value just became a repeater.
- While `cur > k`, shrink from the left: decrement `cnt[nums[l]]`, and when that value's multiplicity drops to `1`, decrement `cur`; then advance `l`.
- After the window is valid, update `ans` with `r - l + 1`.

```text
cnt = empty map
cur = 0; l = 0; ans = 0
for r, x in enumerate(nums):
    cnt[x] += 1
    if cnt[x] == 2:
        cur += 1
    while cur > k:
        cnt[nums[l]] -= 1
        if cnt[nums[l]] == 1:
            cur -= 1
        l += 1
    ans = max(ans, r - l + 1)
return ans
```

Validity is monotone: any sub-window of a valid window is valid, since removing elements can only lower multiplicities. That is the two-pointer precondition, and `cur` is the exact budget gauge - a value contributes to `cur` precisely while its multiplicity is at least `2`, gaining one when it crosses from `1` to `2` and losing one when it falls back from `2` to `1`, so no value is ever double counted no matter how many times it repeats. The inner loop stops shrinking exactly when the window becomes valid, so for each right endpoint `r` the scan records the longest valid window ending at `r`, and the global maximum over all `r` is the answer. A single element always has `cur = 0 <= k`, so the window never empties.

## Complexity

- **Time:** $O(n)$ - each pointer advances at most `n` times, and each move is `O(1)` amortized in the hash map.
- **Space:** $O(n)$ for the map, bounded by the number of distinct values.

## Edge cases

- `k = 0`: the window may hold no repeats at all, so the answer is the longest all-distinct subarray (for `[1, 1, 1, 1, 1]` that is `1`).
- `k` at least the number of distinct values: the whole array qualifies.
- All elements equal with `k >= 1`: one repeater is allowed, so the answer is `n`.
- `n = 1`: answer `1`.
- Values reaching multiplicity three or more: `cur` counts them once, matching the "distinct values" reading of the budget.
