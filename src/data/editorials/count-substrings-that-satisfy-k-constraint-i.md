Count the substrings of a binary string that contain at most `k` zeros or at most `k` ones. A substring is bad only when it has more than `k` of both. With `n <= 50` the limits invite brute force - enumerate all `O(n^2)` substrings and recount each in `O(n)` - but the reference does something simpler to reason about and more useful: a two-pointer window that maintains the counts incrementally, which is exactly the machinery the harder version of this problem needs.

## The key observation

A window that violates the constraint - both counts exceed `k` - stays violating when extended to the right, and shrinking it from the left can only help. So for every right end `r` there is a threshold `l`: windows ending at `r` with start at least `l` are good, and windows with start below `l` are bad. Maintaining the smallest good `l` with a sliding window answers each `r` in amortized `O(1)`.

## Approach

Keep `cnt[0]` and `cnt[1]` for the window `[l, r]` and extend `r` one character at a time. While both counts exceed `k`, drop `s[l]` and advance `l`. After the loop the window itself is good, and every suffix of it is good too, since removing characters never increases a count. Add `r - l + 1` - the number of good substrings ending at `r` - to the answer.

```text
cnt = [0, 0]
ans = 0
l = 0
for r in 0..n-1:
    cnt[s[r] - '0'] += 1
    while cnt[0] > k and cnt[1] > k:
        cnt[s[l] - '0'] -= 1
        l += 1
    ans += r - l + 1
return ans
```

After the while loop `[l, r]` satisfies the constraint. Any window `[l', r]` with `l' >= l` is contained in `[l, r]`, so its counts are no larger; the count that was at most `k` in `[l, r]` is still at most `k` in it. Any window `[l', r]` with `l' < l` contains the window `[l-1, r]` that was rejected when `l` last advanced - it had both counts above `k` - so it is bad. Hence exactly `r - l + 1` good substrings end at `r`, and summing over `r` counts each good substring exactly once, by its right end.

## Complexity

- **Time:** `O(n)` - `l` and `r` each move at most `n` steps.
- **Space:** `O(1)` - two counters.

## Edge cases

- `k >= n`: every substring is good; the window never shrinks and the answer is `n(n+1)/2`.
- Alternating input with `k = 1`: length-3 windows are good, length-4 windows are not, so shrinking happens regularly.
- All characters equal: one count is always 0, so the whole string is good.
- A single character: always good.
- The condition is an OR, not an AND - the loop must continue only while both counts exceed `k`.
