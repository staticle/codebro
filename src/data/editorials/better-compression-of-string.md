`compressed` is a concatenation of "letter followed by frequency" tokens, and we must merge all frequencies per letter and re-emit each letter once, alphabetically. Its length is up to $6 \cdot 10^4$, so one linear parse is enough. The traps: frequencies are multi-digit (`c10`), so reading a single digit per token is wrong; the same letter can appear in many tokens and must be accumulated rather than emitted separately; and sorting must happen after merging, not before.

## Approach

- Walk the string: read the letter at `i`, then consume the maximal digit run, building the number digit by digit.
- Add it to a counter keyed by letter and advance `i` past the digits.
- Emit `letter + total` for the letters in alphabetical order.

```text
cnt = Counter()
i = 0
while i < n:
    c = compressed[i]
    j = i + 1
    x = 0
    while j < n and compressed[j] is a digit:
        x = x * 10 + digit(compressed[j])
        j += 1
    cnt[c] += x
    i = j
return join(c + str(cnt[c]) for c in sorted(cnt))
```

Because the input is a valid compression, every token is exactly one letter followed by a non-empty digit run, so the scan consumes the string token by token without ambiguity. The counter ends up holding each letter's total frequency over the whole input, and the output contains every letter exactly once in alphabetical order - the two properties the better compression requires. Multi-digit totals, such as a letter seen as `9` and `1`, are printed naturally as `10`.

## Complexity

- **Time:** `O(|compressed|)` - the parsing dominates; sorting at most 26 letters is constant.
- **Space:** `O(1)` beyond the output - 26 counters.

## Edge cases

- All letters distinct: the output is the input reordered by letter.
- One letter repeated: a single token with the summed frequency.
- Totals above 9, and above $10^4$ when many tokens share a letter, must be printed in full.
- Already merged and sorted: the output equals the input.
- The total frequency fits in 32 bits: at most about $3 \cdot 10^4$ tokens times $10^4$.
