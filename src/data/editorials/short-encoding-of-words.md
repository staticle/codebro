We need the shortest reference string `s` that ends with `#` and contains every word as a substring starting at some index and running up to the next `#` (or the end). Equivalently, `s` is a concatenation of some words each followed by `#`, and every input word must be a suffix of one of the words placed there - because a word's occurrence stops at the next `#`. Words that are suffixes of others are therefore free, and duplicates cost nothing. The trap is to remove a word that is merely a substring of another (`"me"` inside `"time"` is a suffix and free; `"ti"` inside `"time"` is not). A reversed trie captures exactly the suffix relation.

## Approach

The reference solution builds a trie of the words inserted backwards, so a suffix of a word becomes a prefix of its path, then sums costs over the leaves.

1. For every word, walk its characters from last to first, creating trie nodes as needed. Duplicates share the same path.
2. DFS from the root, tracking `l`, the number of letters on the path plus one for the `#` (the root starts at `1`).
3. If a node has no children, it is the end of a word that is not a suffix of any other: add `l` (word length plus `#`).
4. Otherwise add the results of all children with `l + 1`.

```text
root = new trie node
for word in words:
    node = root
    for ch in reverse(word):
        if node.child[ch] is null:
            node.child[ch] = new trie node
        node = node.child[ch]

cost(node, l):              # l = letters on path + 1
    if node has no children:
        return l            # word length + '#'
    total = 0
    for child in node.children:
        total += cost(child, l + 1)
    return total

return cost(root, 1)
```

## Correctness

In any valid encoding, each word's occurrence lies inside one `word#` block, so the word is a suffix of a block's word. Conversely, if every word is a suffix of some word in a set `S`, concatenating `w#` for `w` in `S` is a valid encoding. An optimal `S` contains no word that is a suffix of another - such a word can be dropped - so `S` is exactly the set of maximal words, and the cost is the sum of `len(w) + 1`. In the reversed trie, a word is a suffix of another exactly when its path is a prefix of the other's, i.e. when it ends at an internal node; maximal words are precisely the leaves. Duplicates collapse onto one path. The DFS therefore adds `len + 1` once per maximal word and nothing for covered ones, which is the optimum.

## Complexity

- **Time:** `O(L)` to build the trie and `O(L)` to traverse it, where `L` is the total length of all words - each character creates at most one node.
- **Space:** `O(L)` for the trie; at most `L + 1` nodes.

## Edge cases

- One word `["t"]`: leaf at depth 1, cost `2` (`"t#"`).
- Duplicates `["time", "time"]`: one path, one leaf, cost `5`.
- A chain of suffixes `["time", "me", "e"]`: only `time` is a leaf, cost `5`.
- A prefix that is not a suffix `["time", "ti"]`: two leaves, cost `5 + 3`.
- Single-letter words that are not suffixes of anything: each contributes `2`.
- Words of length 7 (the maximum): the path depth is 7, `l` reaches `8`.
