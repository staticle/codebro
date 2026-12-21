Each word of the sentence must be replaced by the shortest dictionary root that is a prefix of it, or kept unchanged when no root matches. The naive version compares every word against every root: with up to 1000 roots, 1000 words and 100-character words that is up to `10^8` character comparisons. A trie shares the common prefixes of the roots and turns each lookup into a single walk of the word.

## Approach

- Insert every root into a 26-way trie, marking the node where each root ends.
- For each word, walk down from the trie root one character at a time:
  - if the child for the next character does not exist, no root can be a prefix - keep the word;
  - if the current node is marked as a root end, return the prefix consumed so far - it is the shortest matching root because the walk goes from shortest prefix to longest;
  - if the word ends without either event, keep the word.
- Join the results with single spaces.

```text
insert(w):
    node = root
    for ch in w:
        node = node.child[ch] or new node
    node.terminal = true

replace(w):
    node = root
    for i = 0 .. len(w)-1:
        node = node.child[w[i]]
        if node is null: return w
        if node.terminal: return w[0..i]
    return w

for root in dictionary: insert(root)
outputs = []
for w in sentence.split(" "): outputs.append(replace(w))
return join(outputs, " ")
```

The walk follows exactly the prefixes of the word, so a terminal node at depth `i+1` means `word[0..i]` is a root, and the first terminal node reached is the shortest such root. If a child is missing at some depth, no longer string in the trie can be a prefix of the word either, since every root prefix would have to pass through that node, so the word is left alone. If the loop finishes, no root is a prefix. Thus each word maps to exactly the required replacement.

## Complexity

- **Time:** `O(C + S)` - `C` is the total characters of all roots (trie construction) and `S` the total characters of the sentence (one walk per word).
- **Space:** `O(C)` - at most one trie node per root character, each holding 26 child pointers.

## Edge cases

- Root longer than the word: the walk ends first, so the word is unchanged.
- Root equal to the whole word: the terminal check returns the word itself.
- One root a prefix of another (`"a"`, `"ab"`): the shorter one wins, as required.
- Word sharing no first character with any root: kept as is.
- Single-word sentence with no spaces: split and join still work.
- Duplicate roots: insertion is idempotent.
- Only lowercase letters are allowed, so a fixed 26-slot array is safe.
