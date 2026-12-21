Count the substrings of `s` that contain no repeated character. The string can have 100000 characters, so checking every substring, or even every start for every end, is too slow. The trap is counting only maximal windows: a window of length `L` with distinct characters contains `L` valid substrings ending at its right end, not one.

## Approach

Slide a window `[j, i]` that always contains distinct characters. For each right end `i`, add `s[i]` to the frequency table; while `s[i]` appears more than once, remove `s[j]` and advance `j`. At that point `[j, i]` is valid and `j` is as small as possible, so exactly `i - j + 1` substrings ending at `i` are special - every start from `j` through `i`. Add that number to the answer.

```text
numberOfSpecialSubstrings(s):
    cnt = [0] * 26
    ans = 0
    j = 0
    for i in 0..len(s)-1:
        cnt[s[i]] += 1
        while cnt[s[i]] > 1:
            cnt[s[j]] -= 1
            j += 1
        ans += i - j + 1
    return ans
```

By induction, before adding `s[i]` the window `[j, i-1]` is valid. Only `s[i]` can be duplicated after the addition, so shrinking until it appears once makes the whole window valid again; `j` ends just past the previous occurrence of `s[i]`. Any start before `j` would include both copies of `s[i]` and is invalid, while every start from `j` onward is valid. Hence the window contributes exactly `i - j + 1` substrings, and summing over right endpoints counts every special substring exactly once.

## Complexity

- **Time:** $O(n)$ - `i` and `j` each move forward at most `n` times.
- **Space:** $O(1)$ - 26 counters.

## Edge cases

- One character: `1`.
- All characters equal: every window has length 1, answer `n`.
- All characters distinct: every substring is special, answer $n(n+1)/2$, which exceeds 32 bits at $n = 10^5$.
- Two alternating characters: windows never exceed length 2.
- A repeat far away: the window shrinks only past the previous occurrence, not to the start.
- `j` never moves backward, which is what keeps the algorithm linear.
