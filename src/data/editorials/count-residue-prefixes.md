You are given a lowercase string `s` of length at most 100. A prefix is a **residue** when the number of distinct characters in it equals the prefix length modulo 3, and you must count the residue prefixes. There is no algorithmic depth here - the trap is either overthinking it or recomputing distinctness for every prefix from scratch, which would be quadratic for no reason. A single scan with an incremental set is the whole solution.

## Approach

Walk the string once, adding each character to a set. After adding the character at 1-based position `i`, the set holds exactly the distinct characters of the prefix of length `i`. Compare its size with `i % 3` and count the match.

```text
st = {}
ans = 0
for i, c in enumerate(s, start=1):
    st.add(c)
    if len(st) == i % 3:
        ans += 1
return ans
```

Correctness: the invariant is that after processing position `i`, `st` is exactly the set of characters in `s[0 .. i-1]`, because each character is inserted once and the set deduplicates. The prefix of length `i` is a residue precisely when that set's size equals `i % 3`, which is the condition checked at each step, and every prefix is checked exactly once, so the count is exact. The C reference replaces the set with a 26-entry `seen` array and a running distinct counter that increments only when a letter is unseen - the same set semantics with fixed-size bookkeeping. Note that a prefix length divisible by 3 can never be a residue, since a nonempty prefix has at least one distinct character while `i % 3` is 0.

## Complexity

- **Time:** $O(n)$ - one pass with constant-time set operations.
- **Space:** $O(26) = O(1)$ for the set; the C version uses a fixed 26-entry array.

## Edge cases

- `"abc"`: `"a"` (1 == 1) and `"ab"` (2 == 2) are residues; `"abc"` has 3 % 3 = 0 and never matches. Answer 2.
- `"dd"`: `"d"` qualifies; `"dd"` has 1 distinct character against 2 % 3 = 2. Answer 1.
- Lengths that are multiples of 3 are never residues, however distinct the characters are.
- A single character is always a residue, since 1 == 1 % 3.
- Repeated characters never grow the set, so long runs of one letter stop qualifying after the first position.
