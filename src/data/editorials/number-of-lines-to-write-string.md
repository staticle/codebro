Write `s` across lines of at most 100 pixels, packing as many letters as fit on each line, and report the number of lines plus the width of the last one. There is no choice to make - the statement fixes the layout - so the only real risks are an off-by-one at exactly 100 pixels and starting the line count at zero.

## Approach

- Start with `lines = 1` and `last = 0`: the first line is already open and empty.
- For each character, look up its width `w = widths[c - 'a']`.
- If `last + w <= 100`, append it to the current line: `last += w`.
- Otherwise close the line and open a new one: `lines += 1`, `last = w`.
- Return `[lines, last]`.

```text
lines = 1
last = 0
for c in s:
    w = widths[c - 'a']
    if last + w <= 100:
        last += w
    else:
        lines += 1
        last = w
return [lines, last]
```

After each prefix the invariant is that `(lines, last)` is exactly the greedy layout of that prefix: `lines` lines are closed or open, and `last` is the width of the current (last) line. The induction step is the statement's rule itself - the next letter stays on the current line when it fits within 100 pixels and starts a new line otherwise. Because every width is at most 10, a freshly opened line can always hold the next letter, so `last` never exceeds 100 and no letter is skipped. When the loop ends, `lines` is the total number of lines and `last` the width of the final one.

## Complexity

- **Time:** `O(|s|)` - one width lookup and one addition per character.
- **Space:** `O(1)` - two counters.

## Edge cases

- A single character: `[1, width]`.
- A line filled to exactly 100: the next letter starts a new line, so the boundary is `<=`, not `<`.
- No next letter after a full line: the answer keeps `100` as the last width.
- All widths 10: ten letters per line.
- Widths vary: the greedy rule is applied per letter, never re-balanced across lines.
