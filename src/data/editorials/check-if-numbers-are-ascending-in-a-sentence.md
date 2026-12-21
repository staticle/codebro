A sentence is a space-separated list of tokens, each either a word of lowercase letters or a positive number without leading zeros. Return whether the numbers, read left to right, are strictly increasing. There are at least two numbers. The string is short (at most 200 characters), so this is a scan; the naive traps are comparing the numbers as strings, where `"51" < "7"` lexicographically even though 51 > 7, or losing track of the previous number across the words that sit between them. The reference solution splits the sentence and keeps one running value.

## Approach

Split on spaces. For every token whose first character is a digit, parse it and require it to be strictly greater than the last number seen; otherwise keep the previous value. Words are skipped. The previous value starts at 0, a safe sentinel because every number is positive.

```text
prev = 0
for token in s.split(" "):
    if token[0] is a digit:
        cur = int(token)
        if cur <= prev: return false
        prev = cur
return true
```

Strictness is checked the moment each number is read, and `prev` always holds the immediately preceding number, so a failure means two consecutive numbers violate the order. If the loop finishes, every adjacent pair satisfied `prev < cur`, which by transitivity makes the whole sequence strictly increasing.

## Complexity

- **Time:** $O(|s|)$ - split and scan each token once; parsing a number is bounded by its length.
- **Space:** $O(|s|)$ for the split tokens in the worst case, $O(1)$ auxiliary beyond that.

## Edge cases

- Two equal numbers, `"5 x 5"`: the second fails `cur <= prev`, returns `false`.
- Multi-digit numbers, `"7 51 50 60"`: 51 passes, 50 fails - string comparison would have gotten this wrong.
- Words before the first number or after the last: skipped.
- Consecutive numbers with no word between: still compared, since both tokens start with digits.
- A word cannot start with a digit, so the first-character test identifies numbers exactly.
- At least two numbers are guaranteed, so `prev` is never returned without a real comparison.
