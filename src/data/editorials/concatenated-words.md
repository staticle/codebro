Return every word in the list that can be split entirely into at least two other words from the same list. The important constraint is the total input size (10^5 characters) with individual words at most 30 long: you cannot afford to try every split against every word repeatedly. The naive traps are checking only a single split in half (a concatenated word can have many pieces) and inserting all words into the dictionary up front - then a word could "match" itself as one piece, so each word must only see strictly shorter words.

## Approach

Use a trie plus DFS segmentation, processing words shortest first.

- Sort the words by length ascending.
- Insert each word into the trie only after testing it, so the trie contains exactly the words shorter than the current one (an equal-length word can never be a piece of it).
- To test `w`, walk it from the trie root; at every position where the current node ends a word, recursively test the remaining suffix. An empty suffix means the whole word was covered, so return true.
- Append `w` to the answer if the test succeeds; otherwise insert it.

```text
sort words by length
trie = empty
ans = []
for w in words:
    if segmentable(w): ans.append(w)
    else: trie.insert(w)
return ans

segmentable(w):
    if w is empty: return true
    node = trie.root
    for i, c in w:
        node = node.child(c)
        if node is null: return false
        if node.isEnd and segmentable(w[i+1:]): return true
    return false
```

The trie invariant is that it holds exactly the words already processed, all shorter than `w` (words are unique, and equal-length pieces are impossible since a concatenation is longer than each piece). `segmentable(w)` is true exactly when `w` can be covered end to end by trie words: the walk consumes a prefix that is a word and the recursion covers the rest; conversely any cover corresponds to one end node per piece along the walk. Reaching the empty suffix requires at least two pieces because `w` itself is not in the trie. Sorting guarantees every needed piece is inserted before the word that uses it.

## Complexity

- **Time:** `O(sum |w|^2)`, bounded by `O(30 * total length)` - each test scans suffixes and branches at most once per start position.
- **Space:** `O(total length)` for the trie, plus `O(max word length)` recursion depth.

## Edge cases

- A single word: no shorter word exists, so it is never concatenated.
- `["cat","dog","catdog"]`: only `catdog` is returned.
- `["a","aa","aaa"]`: `aa = a + a` and `aaa = a + aa` both qualify.
- Pieces may repeat: `catsdogcats` uses `cats` twice.
- No concatenated words: return an empty list.
- Words sharing prefixes: the trie walk handles them without repeated substring searches.
