You type `s` on a keyboard where every `'i'` reverses the entire screen instead of inserting a letter; other characters append normally. Return the final screen. The length is at most 100, so the trap is over-thinking it with position formulas - a direct simulation is exact and fast enough.

## Approach

Keep the screen as a growable list. For each character, append it, or reverse the list when it is `'i'`, then join once at the end. This is exactly what the reference does in every language.

```text
t = []
for c in s:
    if c == 'i':
        reverse(t)
    else:
        t.append(c)
return join(t)
```

A reversal flips everything typed so far, so a letter typed after an `'i'` does not go to the front - it is appended to the end of the reversed text. Two consecutive `'i'` cancel and could be skipped, and repeated reversals could be avoided by tracking an orientation flag with two-ended insertion, but with $n \le 100$ the plain simulation is well within limits and mirrors the statement directly.

The invariant is that after processing each prefix of `s`, the list equals the screen produced by typing that prefix. It holds for the empty prefix; appending mirrors typing a normal character, and reversing mirrors the faulty `'i'`. By induction it holds for the whole string, so the join is the required output.

## Complexity

- **Time:** $O(n^2)$ worst case - each `'i'` reverses up to $n$ characters.
- **Space:** $O(n)$ for the screen.

## Edge cases

- No `'i'`: the input is returned unchanged.
- `s` begins with a letter (guaranteed), so the screen is never empty when reversed.
- Consecutive `'i'`s: an even run cancels, an odd run leaves the screen reversed.
- A single character: returned as is.
- `'i'` as the last character: the whole screen is reversed at the end.
- An odd run of `'i'`s flips the orientation; a following letter lands at the end of the flipped text.
- Example: `"poiinter"` reverses twice, then appends `nter`, giving `"ponter"`.
