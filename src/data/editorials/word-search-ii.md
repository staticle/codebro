The board is at most `12 x 12` and the word list can hold 30,000 words of length up to 10. Searching each word independently - a DFS from every cell spelling that word - repeats an enormous amount of work, because long prefixes are shared by many words. The observation that fixes this is that a DFS only cares about prefixes: if it walks the board alongside a trie of all words, one traversal covers every word at once, and a branch dies as soon as the trie has no matching child.

## Approach

Insert every word into a trie whose nodes hold 26 child slots and a `ref` field, the index of the word ending there (or `-1`). Then run a DFS from every cell, carrying the current trie node.

`dfs(node, i, j)` looks up `board[i][j]` among the node's children; if the child is missing, no word continues through this cell, so stop. Otherwise descend. If the new node has a word reference, record that word and clear the reference - the same word can be spelled starting at several cells, and clearing makes it reported once.

Before recursing into the four neighbours, overwrite the cell with `'#'` and restore it afterwards. That marker is the visited set: a path cannot reuse a cell, and the trie walk already guarantees the letters match.

```text
insert all words into trie, ref = index of the word at its terminal
ans = []
dfs(node, i, j):
    child = node.children[board[i][j]]
    if child is None: return
    if child.ref >= 0:
        ans.append(words[child.ref])
        child.ref = -1
    c = board[i][j]; board[i][j] = '#'
    for each in-bounds neighbour (x, y) with board[x][y] != '#':
        dfs(child, x, y)
    board[i][j] = c
for every cell (i, j):
    dfs(root, i, j)
return ans
```

The invariant is that `dfs(node, i, j)` enumerates exactly the board paths starting at `(i, j)` that spell a trie prefix, with no cell repeated. A word is recorded only at a terminal, so nothing is reported that is not in the list; every occurrence of a listed word corresponds to such a path, so nothing is missed. Marking and restoring keeps the board unchanged between starting cells, and `ref = -1` keeps the output duplicate-free.

## Complexity

- **Time:** `O(W * L)` to build the trie, plus the DFS. The DFS is bounded by `O(m * n * 4^L)` in the worst case (`L` the longest word), but the trie prunes branches sharply in practice.
- **Space:** `O(W * L)` for the trie, plus `O(L)` recursion depth.

## Edge cases

- No word can be spelled: answer `[]`.
- A one-cell board: only a one-letter word present in the list can match.
- A word longer than any board path: its branch simply never completes.
- The same word spelled from many starting cells: reported once.
- A word that is a prefix of another, such as `"eat"` and `"eaten"`: both terminals exist, so both can be recorded.
