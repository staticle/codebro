We need the longest word in `words` such that every one of its prefixes is also in `words`, breaking ties by the lexicographically smallest word and returning `""` when none qualifies. The total length of all words is at most $10^5$, so the useful measure is character work, not the number of words. A naive check that repeatedly scans the whole list for every prefix can multiply those lengths together. The prefix relation is local, however: along a word, each next prefix differs by one character, which suggests storing the dictionary as a trie.

## Approach

Insert every word into a trie, marking the node after its final character as terminal. Then test each word by walking its characters from the root. At every node reached after a character, that node must be terminal; otherwise the corresponding prefix is missing and the word is invalid. Because the word itself was inserted, the final node is terminal too, so the walk checks exactly all non-empty prefixes.

For valid words, keep the best one using the required ordering: longer wins, and on equal length the lexicographically smaller string wins. Starting with the empty string makes the first valid word replace it automatically.

```text
trie = new node
for w in words:
    node = trie.root
    for ch in w:
        if node.child[ch] is missing:
            node.child[ch] = new node
        node = node.child[ch]
    node.terminal = true

best = ""
for w in words:
    node = trie.root
    valid = true
    for ch in w:
        node = node.child[ch]
        if node.terminal is false:
            valid = false
            break
    if valid and (length(w) > length(best) or
                  (length(w) == length(best) and w < best)):
        best = w

return best
```

The trie path for a word is exactly its sequence of non-empty prefixes. A terminal marker at each visited node means that prefix occurs in `words`; a missing marker means it does not. Therefore the validity test accepts precisely the words with all prefixes present. The comparison then enforces the two-level tie-break, so the retained word is the required one.

## Complexity

- **Time:** `O(L)` where `L` is the total length of all words - each character is inserted once and tested once; child lookup is constant for a 26-letter alphabet.
- **Space:** `O(L)` trie nodes, each with a fixed 26-slot child array, so the alphabet factor is constant.

## Edge cases

- No word qualifies, including the case where no single-character word exists: return `""`.
- A word whose proper prefix is absent is rejected even if a longer extension exists.
- Duplicate words are harmless: insertion is idempotent and both copies pass the same test.
- Ties in length are resolved by ordinary lexicographic comparison.
- A chain such as `a`, `ab`, `abc` makes every word valid, and the longest one wins.
- Mixed lengths where the longest valid word is not the longest word overall: only valid words participate in the comparison.
