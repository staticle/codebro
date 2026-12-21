Given a lowercase string that is guaranteed to contain a repeated letter, return the letter whose second occurrence comes first. The wording is the whole difficulty: the answer is not the most frequent letter and not the letter whose first occurrence is earliest. In `"abccbaacz"`, `a` appears three times and starts at index 0, but `c`'s second occurrence (index 3) beats `a`'s (index 5). What decides the answer is the index of the second occurrence, so the naive traps - sorting by frequency, or tracking first occurrences - return the wrong letter.

## Approach

- Keep a count per letter: the reference uses a `Counter` (Python) or a 26-slot `int` array (Java, C++).
- Scan the string left to right, incrementing the current letter's count.
- As soon as a count reaches 2, return that letter.

```text
cnt = [0] * 26
for c in s:
    cnt[c] += 1
    if cnt[c] == 2:
        return c
```

Scanning left to right visits positions in increasing order, and a letter's count reaches 2 exactly when the scan arrives at its second occurrence. The first letter to hit 2 therefore has the earliest second occurrence, which is the definition of the answer. Once a letter reaches 2 no later letter can beat it: any letter still at count 0 or 1 would have to place its second occurrence at a later index. Returning immediately is safe. The problem guarantees a repeat exists, which is why the Java and C++ versions can use an unconditional `for(;;)` loop with no fallback return.

## Complexity

- **Time:** `O(n)` - one pass over `s`, `O(1)` work per character.
- **Space:** `O(1)` - at most 26 counters (the Python `Counter` is bounded by the alphabet).

## Edge cases

- Adjacent duplicates, `"aa"` or `"abcdd"`: the repeated letter is returned immediately.
- A letter appearing three or more times: it is returned at its second occurrence, never its third.
- The only repeat sits at the very end: the scan still finds it.
- All 26 letters used: the counter array is exactly full, with no out-of-range index.
