Two strings are close if you can turn one into the other with two operations: swap any two existing characters (so any permutation of the string), and swap the identities of two existing characters everywhere (all `a`s become `b`s and all `b`s become `a`s at once). Decide closeness for strings up to `10^5` over 26 letters. The trap is simulating the operations, or comparing per-letter counts directly - counts can move between letters, so `"aabbc"` and `"abbcc"` are close even though no letter has the same count in both.

## The key observation

Operation 1 makes order irrelevant: only the multiset of letters matters. Operation 2 never changes how many distinct letters there are, nor the multiset of frequencies; it only relabels which letter carries which frequency (any permutation of labels is a product of such swaps). Hence two strings are close exactly when they use the same set of letters and have the same multiset of frequencies.

## Approach

Count each letter in both strings into 26 slots. Check that the set of letters with a non-zero count is identical, then sort both count arrays and compare them.

```text
cnt1 = counts of word1 over 26 letters
cnt2 = counts of word2 over 26 letters
if sorted(cnt1) != sorted(cnt2): return false
if {c : cnt1[c] > 0} != {c : cnt2[c] > 0}: return false
return true
```

The Java reference checks the same two facts slot by slot: it first fails when `(cnt1[i] == 0) != (cnt2[i] == 0)` for any `i`, then compares the sorted arrays with `Arrays.equals`.

Necessity: operation 1 permutes characters, preserving every count; operation 2 swaps two labels, which permutes the counts among letters while preserving both the set of present letters and the multiset of counts. Both conditions are therefore invariant. Sufficiency: if the letter sets match and the sorted counts match, pair letters of `word1` with letters of `word2` that carry equal counts. Realizing that pairing needs only operation 2 (permute labels - any permutation decomposes into transpositions of currently present letters) and operation 1 (reorder positions), so `word1` can be transformed into `word2`. Lengths match automatically because the total counts agree.

## Complexity

- **Time:** `O(|word1| + |word2| + 26 log 26)`, i.e. `O(n)` - two counting passes and a constant-size sort.
- **Space:** `O(1)` - two 26-entry arrays.

## Edge cases

- Different lengths: the totals differ, so the sorted counts cannot match - false.
- `"a"` vs `"aa"`: false.
- Same frequency multiset but different letter sets, e.g. `"aabb"` vs `"aacc"`: false - the set check catches it even though both counts sort to `[0,...,2,2]`.
- Identical strings: true.
- All distinct letters: every count is 1, so the sets must be exactly equal, e.g. `"abc"` and `"bca"`.
- One repeated letter on both sides with equal counts: true.
