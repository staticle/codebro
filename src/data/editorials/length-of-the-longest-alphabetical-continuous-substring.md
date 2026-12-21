Find the longest substring of `s` in which consecutive characters are consecutive letters of the alphabet (`"abc"`, not `"acb"`). Two distinctions drive the traps: it is a substring, not a subsequence, so characters must be adjacent in `s`; and the sequence must be continuous, so the character code must increase by exactly 1, not merely increase. A third trap is wraparound - `"za"` is not continuous even though `z` and `a` are neighbours in a circle. With `n` up to $10^5$, a single pass suffices.

## Approach

Sweep left to right keeping `cnt`, the length of the current run ending at the previous character. If the current character's code is exactly one more than the previous one, extend the run and update the answer; otherwise reset the run to 1. The answer starts at 1 to cover a single character. The reference expresses this with `pairwise`, comparing each adjacent pair of character codes.

```text
answer = cnt = 1
for i = 1 to len(s) - 1:
    if code(s[i]) - code(s[i-1]) == 1:
        cnt += 1
        answer = max(answer, cnt)
    else:
        cnt = 1
return answer
```

Invariant: after handling index `i`, `cnt` is the length of the longest continuous-alphabetical substring ending at `i`, and `answer` is the maximum over all end positions seen. The extension condition is exactly the definition of continuity for the new pair, and a failure means any run ending at `i` restarts at length 1. By induction the invariant holds, so the final answer is the global maximum.

## Complexity

- **Time:** $O(n)$ - one comparison per character.
- **Space:** $O(1)$.

## Edge cases

- Single character: returns 1.
- `"za"`: resets (no wraparound), answer 1.
- Repeated characters (`"aa"`): difference 0, resets.
- `"abacaba"`: the longest is `"ab"`, answer 2.
- `"abcde"`: answer 5.
- A descending pair: resets, and the later character may start a new run.
