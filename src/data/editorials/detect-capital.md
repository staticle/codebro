A word of English letters is correctly capitalized if all letters are uppercase (`"USA"`), none are (`"leetcode"`), or only the first is (`"Google"`). The length is at most 100, so a single scan is plenty; the naive trap is writing a chain of index-based branches that checks each rule literally, which is easy to get subtly wrong on mixed words like `"FlaG"` or `"aBC"`. The reference solution instead reduces the three rules to one uppercase count.

## Approach

Count the uppercase letters once, then compare the count against the three shapes:

- `cnt == 0`: no capitals, so the word is entirely lowercase - rule two.
- `cnt == len(word)`: every letter is a capital - rule one.
- `cnt == 1` and `word[0]` is uppercase: exactly one capital, and it leads - rule three.

If none holds, the usage is wrong. For example `"FlaG"` has two capitals and `"mL"` has one capital in second position; both fail.

```text
cnt = number of uppercase letters in word
return cnt == 0
    or cnt == len(word)
    or (cnt == 1 and word[0] is uppercase)
```

The three conditions cover every legal word: a legal word satisfies one of the rules, and each rule implies its condition (for a one-letter word the rules overlap, but the answer is `true` either way). Conversely, any word satisfying a condition obeys that rule exactly. So the disjunction is true precisely for correctly capitalized words.

## Complexity

- **Time:** `O(n)` - one pass to count capitals, then constant checks.
- **Space:** `O(1)`.

## Edge cases

- One letter, `"a"` or `"A"`: always `true` - every rule is satisfied vacuously.
- `"USA"`: all caps, `cnt == n`.
- `"leetcode"`: no caps, `cnt == 0`.
- `"Google"`: exactly one cap, at the front.
- `"FlaG"`: two caps, not all caps - `false`.
- `"mL"`: one cap but not first - `false`.
- `"aBC"`: two caps but not all caps - `false`.
