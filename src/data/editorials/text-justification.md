Words must be packed greedily into lines of exactly `maxWidth` characters, with spaces distributed between words - evenly, and with the leftmost gaps getting the extra space - except for the last line, which is left-justified and padded on the right. The constraints that matter: every word fits on its own line, and lines are packed as full as possible. The naive traps are justification off by one (the total must be exactly `maxWidth`, not "close") and treating a one-word line like a multi-word line: with one word there are no gaps to distribute, so the word is left-justified and padded, even if it is not the last line.

## Approach

The reference solution builds one line at a time with a greedy window:

- Starting at word `i`, start a line with it and track `cnt`, the length of the line if words were joined with single spaces.
- Keep adding the next word while `cnt + 1 + len(next) <= maxWidth`. This is the maximal prefix that fits, as required.
- If the window reached the end of the words, or contains a single word, emit it left-justified: join with single spaces and append `maxWidth - len(line)` spaces.
- Otherwise fully justify: the words have `cnt - (len(t) - 1)` characters total, so the space budget is `maxWidth` minus that. Divide it among the `len(t) - 1` gaps with `divmod`; each gap gets the quotient, and the first `remainder` gaps get one extra.

```text
ans = []
i = 0
while i < n:
    line = [words[i]]
    cnt = len(words[i])
    i += 1
    while i < n and cnt + 1 + len(words[i]) <= maxWidth:
        cnt += 1 + len(words[i])
        line.append(words[i])
        i += 1

    if i == n or len(line) == 1:
        text = join(line, " ")
        ans.append(text + spaces(maxWidth - len(text)))
        continue

    total_spaces = maxWidth - (cnt - len(line) + 1)
    width, remainder = divmod(total_spaces, len(line) - 1)
    row = []
    for j in range(len(line) - 1):
        row.append(line[j])
        row.append(spaces(width + (1 if j < remainder else 0)))
    row.append(line[-1])
    ans.append(join(row, ""))
```

Correctness of the packing: the inner loop accepts a word exactly when the line with single spaces would still fit, so it stops at the first word that cannot fit - the greedy maximal prefix. Correctness of the justification: with `g` gaps and `S` spaces, `g * q + r = S`, so assigning `q + 1` to `r` gaps and `q` to the rest uses exactly `S` spaces; the first `r` gaps are the leftmost ones, as specified. Each line's visible length is therefore exactly `maxWidth`. The left-justified branch covers both exceptions in the statement.

## Complexity

- **Time:** `O(total characters)` - each word is visited once by the outer/inner scan, and each line is built in time proportional to its width.
- **Space:** `O(total output)` for the answer; `O(maxWidth)` for one line.

## Edge cases

- One word per line: left-justified with padding, never divided by zero gaps.
- Last line: left-justified even if it has several words and even if it is exactly full.
- Word exactly `maxWidth` long: occupies its own line with zero padding.
- Uneven distribution: e.g. 5 spaces over 3 gaps gives `2, 2, 1`.
- Two words: all spaces go into the single gap.
- Many short words: the greedy window fills each line maximally.
