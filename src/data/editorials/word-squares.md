Given up to 1000 unique words of the same length $L \le 4$, return every word square that can be built, reusing words as often as needed. A word square has row $k$ equal to column $k$ for every $k$. The naive trap is to enumerate all $n^L$ sequences of words and test each one at the end; with $n = 1000$ and $L = 4$ that is astronomically large, and almost all of it is wasted because most prefixes cannot be completed.

## The key observation

Suppose rows $0$ through $d-1$ are chosen. Column $d$ of the square is then fixed for its first $d$ characters: its $j$-th character is `rows[j][d]`. Row $d$ must match that prefix, because it is the $d$-th row and column $d$ must read the same. So the next word must start with $p = rows[0][d] + rows[1][d] + \dots + rows[d-1][d]$. A prefix index over the words turns the choice of the next row into "try only words with prefix $p$".

## Approach

Build a trie of all words. Every node stores the indices of the words passing through it, so the node reached by $p$ lists exactly the words with prefix $p$. Then depth-first search with the current rows:

- if `len(rows) == L`, record a copy of `rows`;
- otherwise let $d = \text{len}(rows)$, build the prefix $p$ from the chosen rows, look it up, and for each candidate index append the word, recurse, and pop.

Start the search from every word as the first row. The trie is what makes the pruning total: a prefix with no candidates kills the branch immediately.

```text
trie = empty trie
for i, w in words:
    node = trie
    for c in w:
        node = node.child(c) or new node
        node.indices.append(i)

ans = []
dfs(rows):
    if len(rows) == L:
        ans.append(copy of rows)
        return
    d = len(rows)
    prefix = concatenation of rows[j][d] for j = 0 .. d - 1
    for i in trie.lookup(prefix):
        rows.append(words[i])
        dfs(rows)
        rows.pop()

for w in words:
    dfs([w])
return ans
```

Every recorded sequence is a square: the prefix rule ensures row $d$ starts with column $d$'s known characters, and when all $L$ rows are chosen every row and its column agree. Every square is recorded: its rows satisfy the prefix rule at each depth, so the DFS follows exactly that path, and words may repeat because candidates are indices, not used markers.

## Complexity

- **Time:** $O(nL)$ to build the trie, plus the DFS. Each DFS node costs $O(L)$ for the prefix and lookup; the number of nodes is the number of partial squares, at most $O(n^L)$, so the worst case is $O(n^L \cdot L)$ - acceptable because $L \le 4$ and the prefix filter prunes heavily in practice.
- **Space:** $O(nL)$ for the trie, $O(L)$ recursion, plus the output.

## Edge cases

- $L = 1$: every word alone is a square.
- No completable square: returns `[]`.
- Word reuse is allowed: `["baba","abat","baba","atal"]` is a square using `"baba"` twice.
- Words are unique, so indices are unambiguous.
- A word whose first letter has no matching row kills its branch at depth 1.
