For each query string you must pick a container string with the longest common suffix, breaking ties by shortest length and then by earliest position. Total input length reaches `5 * 10^5`, so comparing each query against every container word (up to `10^4` each) is far too slow. The constraint that matters is that only suffixes are compared, and suffixes are exactly what a trie over reversed strings indexes.

## The key observation

Reverse every string: a common suffix becomes a common prefix. A trie of the reversed container words therefore has a node for every suffix shared by some group of words, and the words sharing a suffix are exactly the words in that node's subtree. Walking a reversed query down the trie as far as possible lands on the longest suffix it shares with any container word.

## Approach

Insert each container word reversed. At the root and at every node along its path, keep the best word seen so far in that subtree, ranked by length and then index; a strict `<` comparison on length means an equal-length word inserted later never replaces an earlier one, which is exactly the tie-break. Querying walks the reversed query while the child exists and returns the stored index of the deepest reached node. The root always holds the globally shortest word, which is the answer when no character matches.

```text
insert(w, i):
    node = root
    update(node, len(w), i)              # root covers the empty suffix
    for c in reversed(w):
        node = node.child[c] (create if missing)
        update(node, len(w), i)          # keep min length, then min index

update(node, length, i):
    if length < node.bestLength:
        node.bestLength = length
        node.bestIndex = i

query(w):
    node = root
    for c in reversed(w):
        if node.child[c] is missing: break
        node = node.child[c]
    return node.bestIndex
```

After all insertions, a node's stored index is the shortest, earliest word that has the node's suffix as a suffix: every word passing through was offered to the node, and the strict length comparison keeps the required tie-break. For a query, the deepest reached node represents the longest suffix of the query that is a suffix of at least one container word. Any word with a longer common suffix would have created a longer trie path, contradicting maximality, so every candidate lies in that node's subtree and none lies outside it - the node's stored index is the answer.

## Complexity

- **Time:** `O(Lc + Lq)` - each character of the container words is inserted once and each query character is walked once, where `Lc` and `Lq` are the total lengths.
- **Space:** `O(26 * Lc)` for the trie nodes with fixed 26-slot child arrays, i.e. `O(Lc)` with the alphabet size treated as constant.

## Edge cases

- No shared character: the query stops at the root, which holds the shortest, earliest word overall.
- Query longer than every container word: the walk stops at the deepest existing node.
- Equal lengths: insertion only replaces on strictly smaller length, so the earliest index survives.
- One word is a suffix of another: they share nodes, and the shorter word wins at those nodes.
- Duplicate words: the first occurrence keeps the node, as the second has equal length.
- `wordsContainer` is never empty, so every node used by a query has a valid index.
