Find the largest length-3 substring of `num` made of a single repeated digit, returned as a string, or `""` if none exists. Leading zeros are allowed, so `"000"` is a legitimate answer. Two traps: scanning left to right and returning the first triple you meet, and converting candidates to integers - `"000"` becomes `0` and can be mistaken for "no answer". There are only 10 possible good integers, so the simplest correct strategy is to test them from largest to smallest.

## Approach

For each digit `d` from `9` down to `0`:

- Form the triple `ddd`.
- Check whether it occurs as a substring of `num` (`str(i) * 3 in num` in the reference).
- Return the first one found.

If the loop finishes, no triple of any digit occurs, so return `""`.

```text
for d = 9 down to 0:
    s = str(d) repeated three times
    if s occurs in num:
        return s
return ""
```

A string is a good integer exactly when it is `ddd` for some digit `d` and occurs in `num`. The loop visits the digits in strictly decreasing order and returns on the first hit, so the returned triple has the largest digit among all triples that occur - and since all triples have length 3 and the same repeated digit, comparing their digits is the same as comparing them numerically or lexicographically. If nothing is found, no good integer exists, and `""` is the required answer. Keeping the result as a string (never an integer) is what preserves `"000"`.

## Complexity

- **Time:** `O(10 * n) = O(n)` - up to ten substring searches, each linear in `num`.
- **Space:** `O(1)` extra space; the triple is at most three characters.

## Edge cases

- `"2300019"`: only `"000"` occurs, and it is returned, not `""`.
- No triple at all, e.g. `"42352338"`: returns `""`.
- Several triples, e.g. `"6777133339"`: `"777"` beats `"333"`.
- Overlapping runs like `"7777"`: `"777"` occurs and is returned.
- A string shorter than three characters: no triple can occur, `""`.
- A triple at the very end of `num`: substring search finds it regardless of position.
- `"000"` versus `"111"`: `"111"` is larger and is checked first, correctly.
