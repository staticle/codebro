Given a string `s`, return its **power**: the length of the longest non-empty substring that uses only one distinct character. With `s.length` up to 500 this is deliberately simple, and the trap is overcomplicating it - counting global character frequencies or sorting characters is wrong, because the repeated characters must be **contiguous**. For example `"abba"` has two `a`s and two `b`s but power 2, not 4. Scanning every substring separately is $O(n^2)$ (or worse with per-substring checks) and unnecessary.

## Approach

One left-to-right pass keeps the length of the current run and the best run seen so far:

- Start with `run = 1` and `ans = 1`; a non-empty string always has power at least 1, and the initialization also handles a length-1 string.
- For each index `i` from 1 to `n-1`, compare `s[i]` with `s[i-1]`.
- If they are equal, the run extends: increment `run` and update `ans = max(ans, run)`.
- Otherwise a new run starts at `s[i]`: reset `run = 1`.
- Return `ans`.

```text
ans = 1
run = 1
for i = 1 .. len(s)-1:
    if s[i] == s[i-1]:
        run += 1
        ans = max(ans, run)
    else:
        run = 1
return ans
```

The invariant is that after processing index `i`, `run` is the length of the maximal constant-character suffix ending at `i`, and `ans` is the maximum `run` observed so far. If `s[i] == s[i-1]` the suffix extends by exactly one; otherwise the only constant suffix ending at `i` is `s[i]` itself, so the run restarts at 1. Every constant-character substring is contained in some maximal run, and each maximal run is recorded when its last character is processed, so the final `ans` equals the power - the maximum over all runs.

## Complexity

- **Time:** $O(n)$ - one pass, constant work per character.
- **Space:** $O(1)$ - two counters.

## Edge cases

- Length 1: the loop body never runs, returns 1.
- All characters equal: returns `n`.
- Strictly alternating characters: every run has length 1, returns 1.
- Several runs of different lengths: the maximum is kept, not the last run.
- Only lowercase English letters per the constraints, so no normalization is needed.
