The pointer starts on 'a' of a circular alphabet, each second either moving one letter clockwise or counterclockwise or typing the current letter. Given a word, return the minimum seconds to type it. The trap is moving clockwise by default - for 'z' from 'a' the shorter way is one step counterclockwise, not 25 clockwise.

## The key observation

Typing every character costs exactly `len(word)` seconds and cannot be avoided. Between consecutive characters you must cover the circular distance, and the cheapest direction is independent of everything else because the pointer's position after typing is fixed: it is the character just typed. So the total is the typing cost plus the sum of `min(d, 26 - d)` for each transition, where `d = |ord(c) - ord(previous)|`.

## Approach

- Start `ans = len(word)` and `cur = 'a'`.
- For each character c: `d = |ord(c) - ord(cur)|`; add `min(d, 26 - d)`; set `cur = c`.
- Return `ans`.

```text
ans = length(word)
cur = 'a'
for c in word:
    d = abs(ord(c) - ord(cur))
    ans += min(d, 26 - d)
    cur = c
return ans
```

Each character contributes at least one typing second, and each transition needs at least the circular distance in moves, so the computed sum is a lower bound. The greedy strategy attains it: it types every character and always takes the shorter of the two directions, and the choice never affects later costs because the pointer ends on the typed character either way. Hence the sum is optimal. This is exactly the reference solution's `ans = len(word)` plus per-character circular distances.

## Complexity

- **Time:** `O(n)` - one pass over the word.
- **Space:** `O(1)` - two scalars.

## Edge cases

- Repeated letters: distance 0, only the typing second is added.
- Wrap-around, e.g. `"za"`: 1 + 1 + 1 + 1 = 4.
- `"bza"` gives 7: clockwise to 'b' (1), type, counterclockwise 2 to 'z' (via 'a'), type, clockwise 1 to 'a', type.
- A single character: `"a"` is 1, `"z"` is 2.
- Ties (distance 13) are fine - either direction costs 13.
