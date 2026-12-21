Build an autocomplete service over a growing history of sentences. After each typed character it returns the three hottest historical sentences with the current prefix, ordered by hot degree and then ASCII order; `#` commits the typed sentence, increments its hot degree, returns nothing, and resets the input. With 100 seed sentences, 5000 calls, and a history that keeps growing, rescanning everything on each keystroke is wasteful. Two traps: ties are ASCII order (space before letters), and a first-time sentence is recorded on `#` while that call still returns `[]`.

## Approach

Use a trie whose nodes have 27 child slots - 26 lowercase letters plus space at slot 26 - and, at terminal nodes, the hot degree and the full sentence. Seed it by inserting every `sentences[i]` with weight `times[i]`. Keep the current prefix as a string.

For `input(c)`:

- If `c` is `#`, insert the current prefix with weight 1 (new sentences get degree 1, old ones are incremented), clear the prefix, and return `[]`.
- Otherwise append `c` and walk the trie along the prefix; if the path disappears, return `[]`.
- From the prefix node, collect every terminal with a positive hot degree as a `(hot, sentence)` candidate.
- Rank by hot degree descending and sentence ascending, and return the first three.

The trie confines matching and ranking to the relevant subtree.

```text
Node: children[27], hot, sentence
init(sentences, times):
    root = new Node
    for i in 0 .. n-1: insert(sentences[i], times[i])
    current = ""
insert(word, add):
    node = root
    for ch in word:
        slot = 26 if ch == ' ' else ch - 'a'
        if node.children[slot] is null: node.children[slot] = new Node
        node = node.children[slot]
    node.hot += add
    node.sentence = word
input(c):
    if c == '#':
        insert(current, 1)
        current = ""
        return []
    current += c
    node = walk from root along current
    if node is null: return []
    hits = []
    visit(node):
        if node.hot > 0: hits.append((node.hot, node.sentence))
        for child in node.children: if child: visit(child)
    sort hits by hot descending, then sentence ascending
    return first 3 sentences of hits
```

The trie holds exactly the history: a terminal's hot degree is its type count, and a prefix path exists exactly when some sentence starts with it. The subtree traversal visits every terminal under that path and nothing else, so the candidate set is exactly the matching history. The comparator puts the hottest first and resolves ties by ASCII order, so taking three gives the required answer, or fewer if fewer match. On `#`, the sentence is inserted before the prefix is cleared, so later queries see it, and returning `[]` matches the specification.

## Complexity

- **Time:** $O(P + S\log S)$ per query, where $P$ is the prefix length and $S$ the number of matching sentences (a bounded size-3 heap gives $O(P + S\log 3)$); insertion costs $O(L)$ for a sentence of length $L$.
- **Space:** $O(T)$ for the trie, where $T$ is the total length of all recorded sentences, with 27 slots per node.

## Edge cases

- A prefix with no matching sentence: return `[]`.
- A space in the sentence: slot 26 handles it.
- `#` for a new sentence stores it with degree 1; for an existing one it increments the degree.
- Fewer than three matches: return all of them.
- Equal hot degrees: ASCII order, for example `"i love leetcode"` before `"ironman"`.
- After `#`, the next character starts a fresh sentence.
- One sentence being a prefix of another: both are candidates while their terminals are in the subtree.
