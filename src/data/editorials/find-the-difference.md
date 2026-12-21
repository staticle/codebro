Two strings: `t` is a shuffled copy of `s` with exactly one extra letter inserted somewhere. Return that letter. The constraint that matters is multiplicity: letters can repeat, so the answer is not simply a letter of `t` missing from `s` as a set - with `s = "a"` and `t = "aa"`, both strings' sets are `{a}` yet the extra letter is `a`. The naive traps are set difference (fails on duplicates) and sorting both strings (correct but $O(n \log n)$ with extra copies). Counting occurrences settles it in linear time.

## Approach

Count how many times each lowercase letter appears in `s`, then consume `t`:

- Build a 26-slot count array from `s`.
- For each character of `t`, decrement its slot.
- The first slot that becomes negative belongs to the extra letter: `t` has one more copy of it than `s` did.
- Return that character.

```text
cnt = array of 26 zeros
for c in s:
    cnt[c - 'a'] += 1
for c in t:
    cnt[c - 'a'] -= 1
    if cnt[c - 'a'] < 0:
        return c
```

An alternative that avoids the array entirely is to XOR the character codes of all characters in both strings: every letter present in both cancels in pairs, and the leftover value is the extra letter. The reference solution uses the counting version.

The multiset of `t` is the multiset of `s` plus one copy of the answer, so for every letter except the answer the totals match, and for the answer `t` has one more. Decrementing in `t`'s order can only drive a slot negative for that letter - all others reach zero at worst - so the first negative slot is exactly the added letter. The order of `t` does not matter because the totals, not positions, decide.

## Complexity

- **Time:** $O(|s| + |t|)$, one pass over each string.
- **Space:** $O(1)$, 26 counters (or a single integer for the XOR variant).

## Edge cases

- `s = ""`, `t = "y"`: returns `y`.
- `s = "a"`, `t = "aa"`: returns `a`; set difference would fail.
- `s = "abcd"`, `t = "abcde"`: returns `e`.
- The extra letter appears before some matching letters in `t`: still found, since counts decide.
- `s = "aabb"`, `t = "ababb"`: returns `b`.
