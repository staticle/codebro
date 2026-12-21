You need the shortest substring of `s` that contains every character of `t` at least as many times as `t` does. Multiplicity matters: if `t` is `"aa"`, a window with a single `a` is not enough. With `m` and `n` up to `10^5`, checking each window separately is far too slow.

The naive trap is to enumerate all `O(m^2)` windows and count characters in each - `O(m^3)` - or to compare character *sets*, which wrongly accepts `"a"` for `t = "aa"`. Even incremental counting over all windows is `O(m^2)`, still too slow at this size.

## The key observation

Validity is monotone in one direction: if a window `[l, r]` is valid, every window with the same `l` and a larger `r` is valid too. So for each right end `r` there is a shortest valid left end, and as `r` grows that left end never moves left. A sliding window with two pointers finds all "minimal for their right end" windows in linear time.

What remains is knowing cheaply when a window is valid. Keep `need[c]`, the required count of `c`, and `window[c]`, its count in the current window. Track `cnt`, the number of matched occurrences: increment it when a character is added while `window[c] <= need[c]`, decrement it when a character is removed while `window[c] <= need[c]` (before the removal). This keeps `cnt = sum over c of min(window[c], need[c])`, and the window is valid exactly when `cnt == len(t)`.

## Approach

- Build `need` from `t`.
- Expand `r` over `s`: add `s[r]` to `window`, and increment `cnt` if this occurrence was still needed.
- While the window is valid (`cnt == len(t)`): record it if it is shorter than the best; then remove `s[l]`, decrementing `cnt` if that occurrence was needed, decrement `window[s[l]]`, and advance `l`.
- Return the best window, or `""` if none was recorded.

```text
need = counts of t
window = empty counts
cnt = 0, l = 0, best_start = -1, best_len = infinity
for r in 0 .. len(s) - 1:
    c = s[r]
    window[c] += 1
    if window[c] <= need[c]:
        cnt += 1
    while cnt == len(t):
        if r - l + 1 < best_len:
            best_len = r - l + 1
            best_start = l
        c = s[l]
        if window[c] <= need[c]:
            cnt -= 1
        window[c] -= 1
        l += 1
return "" if best_start < 0 else s[best_start .. best_start + best_len - 1]
```

Correctness: when the inner loop stops, the window is invalid, and every left end that was valid for this `r` was recorded - so the shortest valid window ending at `r` was recorded. Every valid window `[i, j]` is considered at `r = j`, and the recorded length there is at most its length. Recorded windows are valid by the `cnt` condition, so the minimum recorded is the true answer.

## Complexity

- **Time:** `O(m + n)` - each index of `s` is added once and removed at most once, and counting `t` is linear.
- **Space:** `O(1)` beyond the output - two count tables over the character alphabet (128 entries); `O(m)` if the returned substring is counted.

## Edge cases

- `t` longer than `s` - no window, return `""`.
- `t` with repeated characters - the counts, not the set, decide validity.
- `s == t` - the whole string is returned.
- Characters in `s` that are not in `t` - `need` is zero for them, they never affect `cnt`.
- No valid window at all - `best_start` stays `-1`.
