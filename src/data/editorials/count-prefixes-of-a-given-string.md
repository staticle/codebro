Count how many strings in `words` are prefixes of `s`, counting duplicates separately. The limits are tiny - at most 1000 words, and both words and `s` are at most 10 characters - so the direct check is the whole solution, and there is no reason to build a trie. The traps are conceptual. Do not deduplicate: if `"a"` appears twice and `s = "aa"`, the answer is 2. And get the direction right: `w` must be a prefix of `s`, which is not the same as `s` being a prefix of `w`.

## Approach

For each word, test whether `s` starts with it, and add one for every success.

```text
ans = 0
for w in words:
    if s starts with w:
        ans += 1
return ans
```

`startswith(w)` is true exactly when the first `len(w)` characters of `s` equal `w`, which is the definition of `w` being a prefix of `s`. A word longer than `s` fails automatically, and a word equal to `s` succeeds. Each word is checked independently, so repeated words each contribute, and summing the indicators gives the count. The worst case is a handful of character comparisons per word - at most 10 000 in total - which the constraints keep trivial and which needs no hashing, sorting or trie.

## Complexity

- **Time:** `O(L)` where `L` is the total length of all words - each comparison touches at most `len(w)` characters.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `w` equal to `s`: it is a prefix, so it counts.
- `w` longer than `s`: never a prefix.
- Duplicate words: each occurrence counts.
- `s` of length 1: only single-character words equal to that character count.
- Words that match `s` only in the middle: not prefixes, not counted.
- Every word a prefix: the answer is `words.length`.
