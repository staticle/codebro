Count substrings where at least one character repeats `k` times. Enumerating is `O(n^2)` and hopeless at `n = 3 * 10^5`; the total number of substrings `n(n+1)/2` is about `4.5 * 10^10`, so even the answer needs 64 bits. The reference solution is a single sliding-window pass: for each right end it counts how many starts produce a substring that already contains a `k`-fold character, in `O(1)`.

## The key observation

Maintain a window `[l, r]` whose every character count is below `k`. When `s[r]` arrives, only its own count can reach `k`. Shrink from the left until it is back below `k`; the last removed position was an occurrence of `s[r]`, so every start `p < l` gives a substring `[p, r]` containing at least `k` copies of `s[r]`. Conversely every start `p >= l` keeps all counts below `k`. So the number of qualifying substrings ending at `r` is exactly `l`.

## Approach

Keep 26 counters and the left pointer. For each right end: increment, shrink while the current character's count is `k` or more, then add `l` to the answer. Accumulate in 64 bits.

```text
cnt = [0] * 26
ans = 0
l = 0
for r in 0..n-1:
    c = s[r]
    cnt[c] += 1
    while cnt[c] >= k:
        cnt[s[l]] -= 1
        l += 1
    ans += l
return ans
```

The window invariant after step `r` is that all counts in `[l, r]` are at most `k - 1`; the shrink loop restores it. For starts before `l`, the substring still contains `k` occurrences of `s[r]` - the window has `k - 1` and position `l - 1` holds the last removed `s[r]` - so all `l` of them qualify; for starts at or after `l`, none do. Every substring ends at exactly one `r`, so summing `l` counts each qualifying substring once.

## Complexity

- **Time:** `O(n)` - `l` moves at most `n` steps in total.
- **Space:** `O(1)` - 26 counters.

## Edge cases

- `k = 1`: every non-empty substring qualifies, `n(n+1)/2`.
- No character appears `k` times: the answer is 0.
- The answer overflows 32-bit (Java returns `long`); accumulate in 64 bits.
- Long runs of one character: `l` advances quickly but never beyond `n`.
- Single-character string: 1 for `k = 1`, 0 otherwise.
