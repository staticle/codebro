One operation selects a set of indices in `str1` and increments each selected character by one, cyclically (`'z'` wraps to `'a'`); can `str2` be made a subsequence? Both strings reach $10^5$, so the decision must be linear. The naive traps are enumerating subsets, forgetting the `'z' -> 'a'` wrap, and assuming an index can be incremented twice - it cannot, because the operation is applied at most once to a set.

## Approach

- Keep `i`, the number of characters of `str2` already matched.
- Walk `str1` left to right, computing `d`, the cyclic successor of `c`.
- If `i < str2.length` and `str2[i]` equals `c` or `d`, advance `i`.
- Return whether `i == str2.length`.

```text
i = 0
for c in str1:
    d = 'a' if c == 'z' else chr(ord(c) + 1)
    if i < len(str2) and str2[i] in (c, d):
        i += 1
return i == len(str2)
```

Each position of `str1` can contribute at most one character to the matched subsequence, and that character is either its original value or its successor - exactly what the loop tests. Invariant: after processing a prefix of `str1`, `i` is the length of the longest prefix of `str2` that can be matched as a subsequence using that prefix, with at most one increment per used position. The greedy step is safe by exchange: if `str2[i]` matches the current position, take it; any solution matching `str2[i]` later can move that match to this earlier position, because the remaining suffix of `str1` only gets longer and the rest of `str2` is unchanged. If it does not match, the position is useless for `str2[i]`, and matching a later character while `str2[i]` is still unmatched can never help, since subsequence order requires `str2[i]` first. Hence the greedy never misses a feasible match.

## Complexity

- **Time:** `O(n + m)` - one pass over `str1` with `O(1)` work per character.
- **Space:** `O(1)` - only the index `i`.

## Edge cases

- `str2` longer than `str1`: impossible, and the loop ends with `i < m`.
- `'z'` in `str1`: it matches `'z'` unchanged or `'a'` incremented.
- No usable character: `i` stays 0 and the answer is false.
- `str2` matched early: the remaining characters of `str1` are ignored harmlessly.
- `str2` of length 1: true as soon as one position matches.
- Duplicate letters: the earliest match is always taken, which is optimal.
