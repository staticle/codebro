Find the longest substring of `s` containing at most `k` distinct characters, with `|s|` up to $5\cdot10^4$ and `k` up to 50. Checking every substring and counting its distinct letters is $O(n^2)$; a single sliding window is enough. Note that `k` can be `0`, where the only valid substring is the empty one.

## Approach

Keep a window `[l, r]`, a frequency counter of its characters, and the left pointer `l`. For each character `c`: increment `cnt[c]`; if the window now holds more than `k` distinct characters, decrement the count of `s[l]`, delete it if it reaches zero, and advance `l` by one.

The crucial detail is `if` rather than `while`: the window never shrinks. A violation adds one character and removes one, so the length stays the same; a valid addition grows it by one. The window length is therefore always the best valid length found so far, and the answer is simply the final length, `len(s) - l`.

```text
l = 0
cnt = empty counter
for c in s:
    cnt[c] += 1
    if len(cnt) > k:
        cnt[s[l]] -= 1
        if cnt[s[l]] == 0:
            delete cnt[s[l]]
        l += 1
return len(s) - l
```

Let `W` be the window length. `W` never decreases and grows only when the new window is valid, so `W` is never larger than the true optimum. Conversely, let `[i, j]` be an optimal valid window of length `L`. At time `j`, `l <= i`: `l` can only advance past a position when the window starting there exceeds `k` distinct characters, but every prefix `[i, t]` with `t <= j` is a substring of a valid window and hence valid. So at time `j`, `W = j - l + 1 >= j - i + 1 = L`, and `W` never decreases afterwards. Hence the final `W` equals the optimum. For `k = 0` the counter is emptied immediately at every step, `l` ends at `len(s)`, and the result is `0`.

## Complexity

- **Time:** `O(n)` - each character enters once and `l` advances at most `n` times.
- **Space:** `O(\min(k+1, |\Sigma|))` - the counter holds at most `k + 1` keys.

## Edge cases

- `k = 0`: returns `0`.
- `k` at least the number of distinct characters in `s`: returns `n`.
- One character: returns `1` for `k >= 1`.
- All characters equal: the window never shrinks, returns `n`.
- A third character appearing late, e.g. `"aabca"` with `k = 2`: returns `3`, since the window keeps its best length instead of shrinking.
