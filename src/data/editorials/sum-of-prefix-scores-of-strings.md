For each word, sum the scores of all its non-empty prefixes, where the score of a term is the number of words that have it as a prefix. With up to 1000 words of length 1000, recomputing each prefix's score by scanning all words is far too slow - the shared structure is the point. The traps are counting a word for a prefix it merely contains (it must be a prefix) and forgetting that a word counts for its own prefixes, including itself.

## Approach

Insert all words into a trie. Every node represents one prefix (the path from the root) and stores `cnt`, the number of inserted words that pass through it. Inserting a word increments `cnt` on each node along its path. Then, for each word, walk its path again and sum the `cnt` values: that is exactly the total of the scores of its non-empty prefixes.

```text
Node: children = map or 26-slot array, cnt = 0

insert(word):
    node = root
    for c in word:
        node = node.children[c] or new Node()
        node.cnt += 1

score(word):
    node = root
    total = 0
    for c in word:
        node = node.children[c]
        total += node.cnt
    return total

trie = new Node()
for w in words: insert(w)
return [score(w) for w in words]
```

Invariant: after all insertions, the node reached by prefix `p` has `cnt` equal to the number of words having `p` as a prefix. Each word contributes exactly one increment to every prefix it has and none to any other node, so the count is exact. Walking word `w` visits exactly its non-empty prefixes, so the sum is the definition of its answer. The trie only grows, and every prefix walked exists because `w` itself was inserted.

## Complexity

- **Time:** $O(L)$ where $L$ is the total length of all words - insertion and scoring each touch every character once.
- **Space:** worst case $O(L \cdot A)$ for trie nodes with fixed alphabet arrays ($A = 26$), or $O(L)$ with hash-map children; $O(n)$ for the output.

## Edge cases

- One word: every prefix scores 1, so the answer is its length.
- Duplicate words: each occurrence increments the shared nodes, so a prefix shared by both counts twice.
- One word a prefix of another (`"ab"`, `"abc"`): both increment `"ab"`'s node.
- A word with no shared prefix: every node on its path has count 1, so the answer is its length.
- Single-character words: one prefix each.
- All words with distinct first letters: every answer equals the word's length.
