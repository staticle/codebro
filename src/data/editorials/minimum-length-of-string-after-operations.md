`s` has up to 2 * 10^5 characters. One operation picks an index whose character has an equal character somewhere to its left and somewhere to its right, then deletes the closest equal character on each side - two deletions of one letter. Minimize the final length. The trap is simulating positions: which occurrences are closest changes after every deletion, yet the answer depends only on per-letter counts.

## The key observation

An operation on letter `c` deletes exactly two `c`s and touches no other letter. The condition for `c` only involves occurrences of `c`, so each letter can be reduced independently. If `c` occurs at least three times, some occurrence has a `c` on both sides (the second one always does), so two `c`s can always be deleted. If `c` occurs once or twice, no index has a `c` on both sides, so nothing can be deleted. Therefore each count can be driven to exactly 1 when it is odd, or 2 when it is even, and no further.

## Approach

Count the letters, then sum the terminal size of each letter: 1 for an odd count, 2 for an even positive count, 0 for absent letters. The reference does this with a frequency table and a single pass over the alphabet.

```text
cnt = frequencies of s
ans = 0
for x in cnt.values:
    if x > 0:
        ans += 1 if x % 2 == 1 else 2
return ans
```

Parity is the invariant: an operation removes two occurrences, so the parity of each count never changes, and the process can only stop at 1 (odd) or 2 (even) - exactly the values where no move exists for that letter. Since a count of at least 3 always admits a move, the process reaches that terminal value, and because the letters do not interact, the total minimum is the sum of the per-letter minima. Deleting letters never changes the relative order or the count of any other letter, so there is no cross-letter strategy to exploit.

## Complexity

- **Time:** `O(|s|)` to count, plus `O(26)` to sum.
- **Space:** `O(1)` - 26 counters (or `O(alphabet)` in general).

## Edge cases

- `"aa"`: count 2, no move, answer 2.
- `"a"`: answer 1.
- `"aaa"`: delete two, answer 1.
- `"aaaa"`: two operations? No - the first leaves 2, so the answer is 2.
- `"abaacbcbb"`: counts `a=3, b=4, c=2`, answer `1 + 2 + 2 = 5`.
- All letters distinct: every count is 1, the string is unchanged.
- Zero counts must contribute 0, which is why the reference guards with `if x > 0` (a bare `1 if odd else 2` would add 2 for every absent letter).
