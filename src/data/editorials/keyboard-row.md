Keep, in order, the words that can be typed with letters from a single row of the American keyboard - `qwertyuiop`, `asdfghjkl`, or `zxcvbnm` - and preserve each word's original casing. Case does not matter for the row test. The naive trap is checking only the first letter's row and then assuming the rest, or treating uppercase letters as different characters; a word like `Alaska` mixes cases but stays on the home row.

## Approach

Represent the three rows as sets of lowercase letters. For each word, build the set of its lowercased characters - duplicates collapse, which is fine because only membership matters - and test whether that set is a subset of one of the three row sets. If it is, append the original word unchanged.

```text
rows = [set("qwertyuiop"), set("asdfghjkl"), set("zxcvbnm")]
ans = []
for w in words:
    s = set(lower(w))
    if s <= rows[0] or s <= rows[1] or s <= rows[2]:
        ans.append(w)
return ans
```

A word is typeable on one row exactly when every distinct letter it contains belongs to that row, which is precisely the subset condition: `s <= row` means no element of `s` lies outside `row`. Lowercasing makes the test case-insensitive, as required, and does not affect which row a letter belongs to. If a word uses letters from two rows, its set is a subset of neither row set, so it is rejected; if it uses one row only, that row's set contains it. Appending `w` rather than its lowercase form preserves the requested output. The three row sets are fixed and disjoint, so the order of the checks does not matter.

## Complexity

- **Time:** $O(L)$ where $L$ is the total number of characters across all words - each word is lowercased and inserted into a set, with at most 26 distinct letters.
- **Space:** $O(1)$ auxiliary - the three row sets and one per-word set are bounded by the alphabet; the output holds the accepted words.

## Edge cases

- A one-letter word: its set is a subset of the row containing that letter, so it is always accepted.
- All uppercase (`"HELLO"`): lowercased before the test, and the original spelling is returned.
- Mixed case (`"Dad"`): the set is `{d, a}`, a subset of the home row.
- A word spanning rows (`"omk"`): rejected.
- Repeated letters (`"adsdf"`): the set collapses them and the word is accepted on the home row.
- Upper- and lowercase forms of the same letter: they map to the same row, so casing never changes the decision.
