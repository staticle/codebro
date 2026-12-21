Given a string `s` and a dictionary of words, return every sentence formed by inserting spaces so that each piece is a dictionary word. Words may be reused. The naive approach - enumerate all $2^{n-1}$ split positions and keep the valid ones - wastes most of its work on prefixes that are not words, and testing membership in a list at every step adds another factor. With $n \le 20$ the search itself is acceptable, but it should only ever walk down valid prefixes.

## Approach

The reference builds a trie of `wordDict`, then does a depth-first search over suffixes of `s`:

1. Insert every dictionary word into the trie.
2. `dfs(suffix)`: if the suffix is empty, return a list containing the empty word sequence - the one way to segment nothing.
3. Otherwise, for each prefix length `l` from `1` to `len(suffix)`, test the prefix in the trie. If it is a word, recurse on the remainder and prepend the prefix to each returned sequence.
4. Join every complete sequence with single spaces.

The trie makes prefix tests share work: a failed prefix stops as soon as a character is missing, and all words with the same prefix reuse the same nodes.

```text
build trie from wordDict

dfs(suffix):
    if suffix is empty: return [ [] ]
    result = []
    for l = 1 to len(suffix):
        word = suffix[0..l-1]
        if trie.contains(word):
            for rest in dfs(suffix[l:]):
                result.append([word] + rest)
    return result

return [" ".join(seq) for seq in dfs(s)]
```

Every sentence is a sequence of dictionary words whose concatenation is exactly `s`, so it corresponds to a chain of split points where each piece is in the trie - and the DFS tries every split point, keeping exactly those chains, so it is complete. Conversely each returned chain concatenates to `s` and consists only of dictionary words, so it is sound. The empty-suffix base returns exactly one completion, so each segmentation is produced once, and different chains differ at some split point, so there are no duplicates. Testing `catsandog` with `[cats, dog, sand, and, cat]` explores `cat`/`cats` prefixes but no full chain reaches the end, giving `[]`.

## Complexity

Let $n = |s|$ and $L$ the maximum word length. A trie test costs $O(L)$ (bounded by $n$ here). In the worst case the search visits all split positions, $O(2^n)$ chains, each costing up to $O(n)$ to test and copy - exponential, but the answer itself can be exponential and the problem bounds its total length at $10^5$. Space is $O(n)$ recursion depth plus the trie and the output. The reference recomputes suffixes rather than memoizing them; caching `dfs` results per suffix index would avoid repeated work but is not needed at $n \le 20$.

## Edge cases

- No valid segmentation: returns `[]` (the empty list, not a list with an empty string).
- `s` itself in the dictionary: the whole string appears as one sentence alongside any finer segmentations.
- A word longer than the remaining suffix is never tested - the loop stops at the suffix length.
- Single-character `s`: either the character is a word or the result is empty.
- Repeated words in the dictionary are impossible (the constraints promise uniqueness), but reusing a word in different positions is allowed and falls out of the recursion naturally.
