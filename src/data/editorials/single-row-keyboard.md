A keyboard is 26 keys in one row, given as a permutation string, and the finger starts at index 0. Moving between indices `i` and `j` costs `|i - j|`. Given a word, return the total typing time. The only real traps are forgetting the initial position 0 and re-scanning the keyboard for each character instead of precomputing where each letter lives.

## Approach

- Build a position map: for each index in `keyboard`, record its character's index.
- Keep `cur = 0`, the finger's current position, and `total = 0`.
- For each character `c` of `word`: `total += |pos[c] - cur|`, then `cur = pos[c]`.
- Return `total`.

```text
pos = { keyboard[i]: i for i in 0..25 }
cur = 0; total = 0
for c in word:
    total += abs(pos[c] - cur)
    cur = pos[c]
return total
```

Typing `word` is exactly the sequence of moves from 0 to the position of its first letter, then to the second, and so on. The cost of each move is the absolute index difference, and summing them gives the length of the finger's path. Because `keyboard` contains every lowercase letter exactly once, `pos[c]` always exists and is unique. No choice is involved - the finger has no alternative route - so the computed sum is exactly the required time.

## Complexity

- **Time:** $O(26 + |word|)$ - one pass to build the map and one pass over the word.
- **Space:** $O(1)$ - a 26-entry map or array.

## Edge cases

- The first letter is at index 0: no initial movement is charged.
- The first letter is elsewhere: the distance from 0 is charged, which a loop that forgets the starting position would miss.
- Repeated letters: each occurrence still moves the finger from wherever it currently is.
- A one-character word returns just the distance from 0 to that key.
- Any keyboard permutation works; nothing depends on the standard alphabet order.
