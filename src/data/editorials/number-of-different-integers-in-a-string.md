Letters act as separators, maximal digit runs are the integers, and leading zeros are ignored when comparing them - `"a1b01c001"` contains one distinct integer. With a string of up to 1000 digits, parsing runs into machine integers is risky because the runs can exceed 64 bits; the reference keeps them as strings and uses a set.

## Approach

Scan the string with an index $i$:

1. If `word[i]` is a digit, first skip every `'0'`. What remains of the run is its canonical decimal form: no leading zeros, possibly empty when the run was all zeros.
2. Let $j$ start at $i$ and advance over digits. Add `word[i:j]` to a set, then jump to $j$.
3. Advance $i$ otherwise, and return the set's size.

```text
seen = empty set
i = 0
while i < len(word):
    if word[i] is a digit:
        while i < len(word) and word[i] == '0': i += 1
        j = i
        while j < len(word) and word[j] is a digit: j += 1
        seen.add(word[i:j])
        i = j
    i += 1
return size of seen
```

Every maximal digit run is visited exactly once: the outer scan enters at its first digit, the zero skip stays inside it, $j$ stops at the first non-digit, and $i$ jumps past the run. For a run containing a nonzero digit, the slice is its decimal representation with leading zeros removed; for an all-zero run it is the empty string, which serves as the single canonical form of zero. Stripping leading zeros is exactly the equivalence the problem defines, and nonempty canonical strings without a leading zero represent distinct integers, so two runs are equal as integers precisely when their slices are equal. The set therefore contains one element per distinct integer.

## Complexity

- **Time:** $O(n)$ - each character is examined a constant number of times.
- **Space:** $O(n)$ - the set of slices in the worst case.

## Edge cases

- No digits: the set stays empty, answer `0`.
- All zeros, like `"000"`: one empty slice, answer `1`.
- Leading zeros: `"a1b01c001"` gives `{"1"}`, answer `1`.
- Digits at either end of the string: the scan handles a run without a separator on one side.
- A 1000-digit run: stored as a string, so there is no overflow.
- Single character `"0"`: answer `1`.
