Return the greatest letter (latest in the alphabet) that appears in both lowercase and uppercase in `s`, as an uppercase string, or `""`. The string can be 1000 characters, but there are only 26 letters to consider, so the only real questions are which letter is greatest and whether both cases occur. The trap is scanning the string once per letter, or forgetting that the answer must be uppercase.

## Approach

Collect the characters into a set. Duplicates collapse, so the set answers "does this exact character occur?" in O(1). Then walk `Z` down to `A` and return the first letter `c` for which both `c` and `c.toLowerCase()` are in the set. Because the scan is descending, the first hit is the greatest such letter; if none is found, return the empty string. An array of 52 booleans would work equally well, but the set needs no indexing arithmetic.

```text
seen = set(s)
for c from 'Z' down to 'A':
    if c in seen and lower(c) in seen:
        return c
return ""
```

Set membership is exactly "occurs in `s`", so the condition `c in seen and lower(c) in seen` is exactly "`c` occurs in both cases". The loop examines letters in strictly decreasing order, so the first one satisfying the condition is the greatest; and any letter satisfying it is at or below that first hit, so none can be greater. If the loop finishes, no letter occurs in both cases.

## Complexity

- **Time:** $O(n + 26)$.
- **Space:** $O(\min(n, 52))$ for the set.

## Edge cases

- No letter in both cases: `""`.
- Both cases of several letters: the greatest wins, e.g. `Zz Aa` gives `Z`.
- Only one case present: not counted.
- `"aA"` gives `A`, not `a`.
- A single-letter string gives `""`.
- Repeated characters are irrelevant - the set keeps one copy, and only presence matters.
- If all 26 letters appear in both cases, the scan stops immediately at `Z`.
