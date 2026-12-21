A string over `Q`, `W`, `E`, `R` with length divisible by four is balanced when each letter appears `n / 4` times. We may replace one substring with any string of the same length and want the shortest such substring that can make the whole string balanced. Trying every substring and every replacement is the naive trap - $O(n^2)$ or worse for `n = 10^5`. The constraint that matters is that the replacement can be *anything*: only the letters left outside the window are fixed.

## Approach

- Let `m = n / 4` and count the letters of `s`.
- If every count is already at most `m`, no letter is in excess and the string is balanced: return `0`.
- Otherwise slide a window `[j, i]` over the string, maintaining `cnt` as the letter counts *outside* the window. Initially `cnt` is the total count; when index `i` enters the window, decrement `cnt[s[i]]`.
- The window is feasible exactly when every `cnt[c] <= m`.
- For each right end `i`, enter `s[i]`, then while the window is feasible record `i - j + 1` as a candidate and shrink from the left (increment `cnt[s[j]]`, then `j += 1`).

```text
m = len(s) // 4
cnt = frequency of each letter in s
if all cnt[c] <= m:
    return 0
ans = len(s)
j = 0
for i in 0 .. len(s) - 1:
    cnt[s[i]] -= 1          # s[i] enters the window
    while j <= i and all cnt[c] <= m:
        ans = min(ans, i - j + 1)
        cnt[s[j]] += 1      # shrink: s[j] leaves the window
        j += 1
return ans
```

Feasibility is exact: outside letters cannot change, so for each `c` the window must supply `m - cnt[c]` copies of `c`. When all `cnt[c] <= m` those demands are non-negative and sum to `4m - (n - window_length) = window_length`, so a replacement string meeting them always exists. If some `cnt[c] > m`, no replacement can fix the excess. Minimality follows from monotonicity: enlarging a window only removes letters from the outside, so feasibility is monotone, and for each right end the while loop shrinks to the smallest feasible window. Every window is considered when its right end is reached, so the smallest recorded length is optimal. Since `j` never moves backwards, each index enters and leaves the window at most once.

## Complexity

- **Time:** `O(n)` - each index is added to and removed from the window once, and the feasibility check examines four counters.
- **Space:** `O(1)` - four counters.

## Edge cases

- Already balanced: returns `0`.
- `QQQQ`: `m = 1`, the best window holds three `Q`s, answer `3`.
- One excess letter, e.g. `QQWE`: answer `1`.
- Excess spread over several letters: the window must cover enough of each.
- Outside counts exactly `m`: still feasible, the window fills the rest.
- The whole string is always a feasible window, so `ans` is always set before returning.
- `n = 4`: either balanced or fixed by a window of length at most `3`.
