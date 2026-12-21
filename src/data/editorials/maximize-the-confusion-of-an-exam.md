You are given a string `answerKey` of `'T'` and `'F'` answers and an integer `k`, and you may flip at most `k` answers. Return the length of the longest run of equal answers you can create. With `n` up to $5 \cdot 10^4$, enumerating every interval and counting the minority letter inside it costs $O(n^2)$ and is too slow. The reference solution never enumerates intervals.

## Approach

A window of `'T'`s after flipping is exactly a substring containing at most `k` `'F'`s; symmetrically for `'F'`. So define `f(c)` as the length of the longest substring with at most `k` characters different from `c`, and return $\max(f(\text{'T'}), f(\text{'F'}))$.

`f` is a non-shrinking sliding window. `l` is the window's left edge and `cnt` counts occurrences of `c` in `answerKey[l..r]` as the scan advances `r`:

- Add the current character: `cnt += (ch == c)`.
- If `cnt > k`, the window holds too many non-`c` characters. Drop the left character (`cnt -= (answerKey[l] == c)`) and advance `l` by one.

The window never shrinks: a violation slides it right by one instead. Its length is non-decreasing, and `n - l` at the end is the best valid length seen anywhere.

```text
f(c):
    cnt = 0, l = 0
    for ch in answerKey:
        cnt += ch == c
        if cnt > k:
            cnt -= answerKey[l] == c
            l += 1
    return len(answerKey) - l

return max(f('T'), f('F'))
```

Invariant: after the scan reaches index `r`, the window length `r - l + 1` equals $M_r$, the longest valid window inside `answerKey[0..r]` - even though the window itself may no longer be valid. If `cnt <= k`, the window ending at `r` is valid and one longer than the previous best, so both the window and $M_r$ grow by one. If `cnt > k`, no valid window of length $M_{r-1} + 1$ can end at `r`: the current window would be its suffix and would contain no more non-`c` characters, contradicting invalidity. Hence $M_r = M_{r-1}$ and the length stays put. At the end $M_n$ is the best for that target, and a longest run is either all `'T'`s or all `'F'`s, so the maximum over the two targets is the overall answer.

## Complexity

- **Time:** $O(n)$ - each character is visited once per target, twice overall.
- **Space:** $O(1)$ - a few counters.

## Edge cases

- `k >= n`: every answer can be flipped to one value, so the answer is `n`.
- Already uniform string: the window never overflows and returns `n`.
- Alternating `"TFTFT"` with `k = 1`: the best window is 3.
- Overflow caused only by the leftmost character: the code drops exactly `answerKey[l]`, the left edge, and advances past it.
- `answerKey` of length 1: returns 1 for either target.
