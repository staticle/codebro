Return the longest substring in which no character occurs more than twice. `n <= 100`, so even cubic brute force would pass, but the reference is the standard `O(n)` sliding window - the same pattern that scales to `10^5`.

## Approach

Grow a window `[l, r]` to the right while keeping per-character counts. When the newly added `s[r]` reaches 3, shrink from the left until its count is back to 2 - no other character can be over the limit, because the window was valid before adding `s[r]`. Record the window length after each step.

```text
ans = 0
l = 0
cnt = {}
for r, c in enumerate(s):
    cnt[c] += 1
    while cnt[c] > 2:
        cnt[s[l]] -= 1
        l += 1
    ans = max(ans, r - l + 1)
return ans
```

Why correct: after the loop the window is valid, so `r-l+1` is an achievable length. It is also the longest valid window ending at `r`: the last shrink removed an occurrence of `s[r]` when three of them were in the window, so any earlier start still contains three occurrences of `s[r]`. Hence no longer valid window ends at `r`, and maximizing over all right ends finds the global optimum.

On `"bcbbbcba"` the window reaches `"bcb"`, then stays at length 3 while the run of `b`s forces the left edge forward, and finally ends as `"bcba"` with length 4 - the answer.

## Complexity

- **Time:** `O(n)` - `l` and `r` each move at most `n` steps.
- **Space:** `O(1)` - at most 26 counters.

## Edge cases

- `"aaaa"`: the window never exceeds 2, answer 2.
- All distinct: the whole string, `n`.
- `"bcbbbcba"`: 4.
- `n = 2`: always 2 - no character can occur three times.
- A character with exactly two occurrences never forces a shrink.
