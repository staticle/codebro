Given a `text` and a list of unique `words`, return every index pair `[i, j]` such that `text[i..j]` equals one of the words, sorted by `i` and then by `j`. Matches may overlap and the same region can match only one word because words are unique. With `text.length <= 100` and at most 20 short words, the naive trap is not efficiency but bookkeeping: generating matches out of order and then sorting, or forgetting overlaps such as `"aba"` occurring at both `[0,2]` and `[2,4]` in `"ababa"`.

## Approach

The reference keeps the words in a hash set and enumerates all substrings.

1. Insert every word into a set.
2. For each start `i` from `0` to `n-1`, extend the end `j` from `i` to `n-1`.
3. If `text[i..j]` is in the set, append `[i, j]`.

```text
s = set(words)
n = len(text)
ans = []
for i in 0..n-1:
    for j in i..n-1:
        if text[i..j] in s:
            ans.push([i, j])
return ans
```

Every pair `(i, j)` with `i <= j` is visited exactly once, so each matching substring contributes exactly one pair and nothing else is appended - overlaps are naturally included because different pairs are independent. The loops run `i` ascending and `j` ascending within each `i`, which is precisely the required sort order, so no explicit sort is needed. Set membership handles the word comparison in one lookup rather than comparing against each word.

## Complexity

- **Time:** \(O(n^2 \cdot L)\) where \(L\) is the longest word - there are \(O(n^2)\) substrings and slicing/hashing one costs up to \(O(L)\). With \(n \le 100\) this is at most about \(10^4\) lookups of short strings.
- **Space:** \(O(W + M)\) for the word set and the output pairs, where \(W\) is the total length of the words and \(M\) the number of matches (up to \(O(n^2)\)).

## Edge cases

- No word matches: returns an empty array.
- A word longer than the text: it can never match.
- Words that are prefixes of each other, e.g. `"ab"` and `"aba"`: both pairs, `[0,1]` and `[0,2]`, are recorded.
- Overlapping occurrences: all pairs are enumerated separately.
- A single-character text matching a single-character word: `[[0,0]]`.
- A text of one repeated letter with a one-letter word: every interval is reported, not just each letter once.
