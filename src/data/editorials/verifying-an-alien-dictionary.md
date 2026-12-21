We are given a list of words and a permutation `order` of the 26 lowercase letters describing an alien alphabet, and must decide whether the words are sorted lexicographically under that alphabet. The naive trap is sorting a copy of the words with a custom comparator and comparing it against the input - correct, but with needless overhead and room for prefix mistakes - or forgetting the prefix rule entirely: a longer word starting with a shorter one comes after it, so `["apple", "app"]` is not sorted. The reference solution instead checks the defining property directly, one character column at a time.

## Approach

Build a rank map from each character to its position in `order`. Then for each column index `i` from 0 to 19 (the maximum word length):

- Keep `prev`, the rank seen in the previous word at this column, starting at `-1`.
- Keep `valid = true`, meaning every adjacent pair differs at this column.
- For each word, set `curr` to `-1` if the word has already ended, otherwise to the rank of its `i`-th character.
- If `prev > curr`, the previous word is greater than the current one - return false immediately.
- If `prev == curr`, this adjacent pair is still tied at this column, so set `valid = false`.
- Otherwise `prev < curr` and this pair is already decided.

If a whole column passes with `valid` still true, every adjacent pair was strictly ordered there, so the list is sorted and we return true. If no column achieves that, all remaining ties are prefix ties, which are still in order, so the answer is true.

```text
rank = {c: i for i, c in enumerate(order)}
for i in 0 .. 19:
    prev = -1
    valid = true
    for word in words:
        curr = -1 if i >= len(word) else rank[word[i]]
        if prev > curr: return false
        if prev == curr: valid = false
        prev = curr
    if valid: return true
return true
```

## Correctness

A sequence is lexicographically sorted exactly when every adjacent pair `(a, b)` satisfies `a <= b`. For such a pair, either `a` is a prefix of `b` (all shared columns tie, then `a` ends), or at the first differing column the rank of `a`'s character is smaller. The scan checks all adjacent pairs simultaneously: `prev > curr` is precisely a violation at a first difference (including the case where `a` is longer, since an ended word has rank `-1`), and `prev == curr` records that the pair has not been decided yet. A column with no ties has decided every pair, all in the correct direction, so returning true early is sound. If ties survive every column, each tied pair is equal or prefix-related and therefore ordered, so the final true is sound too.

## Complexity

- **Time:** `O(20 · n)` character comparisons, where `n` is the number of words - effectively `O(total input length)` since 20 is the maximum word length, and the rank lookup is constant.
- **Space:** `O(26)` for the rank map.

## Edge cases

- One word: the first column has no tied pair, and it returns true immediately.
- `["apple", "app"]`: at column 3 the longer word has rank of `l` and the shorter has `-1`, so false.
- Equal adjacent words: they tie in every column, and the loop ends with true.
- A pair differing at the first column: decided immediately, later columns irrelevant.
- Arbitrary `order` permutation: only ranks matter, not letter values.
- Words of different lengths: the `-1` sentinel handles ending words consistently.
