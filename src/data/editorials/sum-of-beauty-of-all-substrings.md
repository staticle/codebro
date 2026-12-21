For every substring of `s`, its beauty is the highest character frequency minus the lowest frequency among the characters that actually occur, and the task is to sum that over all substrings. The length cap is only 500, but the naive trap is rebuilding each substring's 26-slot histogram from scratch: there are about 125,000 substrings, so that is `O(n^3)` character work and an easy way to time out in slower languages. The fix is to fix the left endpoint and grow the right endpoint one character at a time, so each new substring reuses the previous histogram after a single increment.

## Approach

- Keep `ans = 0` and `n = s.length`.
- For each left index `i`, start a fresh 26-entry count array.
- Extend `j` from `i` to `n - 1`, incrementing `cnt[s[j] - 'a']`.
- Scan the 26 counters: the maximum over all entries, and the minimum over entries that are positive - a zero means the letter is absent, not "least frequent".
- Add `max - min` to `ans` and continue with the next `j`.

```text
ans = 0
for i in 0 .. n-1:
    cnt = [0] * 26
    for j in i .. n-1:
        cnt[s[j]] += 1
        mx = max(cnt)
        mn = min(cnt[v] for v in 0 .. 25 if cnt[v] > 0)
        ans += mx - mn
return ans
```

The invariant is that just after the increment, `cnt` is exactly the frequency table of `s[i..j]`: it starts empty for the empty prefix and each step adds the single character `s[j]`. The beauty computed from it is therefore the beauty of that substring by definition, and the two nested loops visit every pair `i <= j` exactly once, so every substring contributes exactly once. Skipping zero entries matters: including them in the minimum would always produce `0` and make the answer wrong (for example `"abc"` would report beauty `1` instead of `0`).

## Complexity

- **Time:** `O(n^2 * 26)`, i.e. `O(n^2)` for a fixed alphabet - there are `O(n^2)` substrings and each costs one 26-slot scan.
- **Space:** `O(26)` for the counter, since only one histogram is alive at a time (the `Counter` variant stores at most 26 keys too).

## Edge cases

- Length 1: the only substring has one character, `max == min == 1`, beauty `0`.
- All characters equal: every substring has one distinct character, so every beauty is `0`.
- A substring with a single distinct letter must not have its missing letters counted as frequency `0`.
- Mixed repeats like `"aabcb"`: substrings such as `"aab"` have counts `{a: 2, b: 1}` and beauty `1`.
- The total is at most `n` per substring over `O(n^2)` substrings, so it fits comfortably in a 32-bit integer even for `n = 500`.
