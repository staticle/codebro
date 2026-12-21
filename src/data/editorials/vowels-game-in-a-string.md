`s` has up to 10^5 lowercase letters. Alice moves first and must delete a non-empty substring containing an odd number of vowels; Bob must delete one containing an even number (zero counts as even). A player with no legal move loses, and both play optimally. The trap is trying to search game states: the letters that are not vowels never matter, and the whole game collapses to a single question about the string.

## The key observation

If `s` has no vowels, every substring has zero vowels, so Alice has no legal move and loses immediately.

If `s` has `V >= 1` vowels, Alice always wins:

- `V` odd: she deletes the entire string (odd count). Bob then faces the empty string, which has no non-empty substring, so he loses.
- `V` even: she deletes a substring with exactly one vowel - a single vowel character is enough - leaving `V - 1` vowels, which is odd. Bob's move deletes an even number, so after his turn the count is still odd (and at least one vowel remains). Alice then deletes the whole remaining string, which is non-empty with an odd vowel count, and Bob is stuck again.

So the answer is simply whether `s` contains at least one vowel.

## Approach

Scan the string and return true on the first `a`, `e`, `i`, `o` or `u`; return false if the scan finishes. The reference implements exactly this with a membership check against the five vowels.

```text
for c in s:
    if c in "aeiou":
        return true
return false
```

The correctness argument is the case analysis above. In the no-vowel case Alice has no move, so Bob wins. In the vowel case Alice's first move always leaves an odd number of vowels (zero when she takes everything, `V - 1` when `V` is even); Bob's even removal preserves that parity, so whenever he can move at all, Alice can respond by taking the whole remaining string. The game therefore ends on Bob's turn, which means the scan's answer is exact, not just a heuristic.

## Complexity

- **Time:** `O(|s|)` - at most one pass, returning early on the first vowel.
- **Space:** `O(1)`.

## Edge cases

- `"bbcd"`: no vowel, Alice cannot move, false.
- `"a"`: Alice deletes it, Bob has nothing, true.
- `"aa"`: Alice takes one `a` (one vowel), Bob has only odd-vowel substrings left, true.
- `"leetcoder"`: contains `e`, `e`, `o`, `e`, true.
- `"aeiou"` and any other all-vowel string: true.
- A single vowel anywhere is enough; the consonants around it only affect how much text remains, never who wins.
