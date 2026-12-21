List every string of length $n$ over `a`, `b`, `c` with no two equal adjacent characters, in lexicographic order, and return the $k$-th one (or the empty string if there are fewer than $k$). Here $n \le 10$ and $k \le 100$, so there are at most $3 \cdot 2^9 = 1536$ strings.

The naive trap is generating all happy strings, sorting them, and indexing - correct but pointless, since a depth-first walk over prefixes in alphabetical order already produces them sorted. The other common mistake is the off-by-one between $k$ (1-based) and the stored list (0-based), and failing to return `""` when $k$ exceeds the total.

## Approach

Run a DFS with a shared buffer. When the buffer reaches length $n$, append a copy to the answer. Before branching, stop if the answer already holds $k$ strings. Try `a`, `b`, `c` in that order, skipping a letter equal to the buffer's last character.

```text
ans = []
s = []
dfs():
    if len(s) == n:
        ans.append(join(s))
        return
    if len(ans) >= k:
        return
    for c in "abc":
        if s is empty or s[-1] != c:
            s.push(c)
            dfs()
            s.pop()
dfs()
return ans[k-1] if len(ans) >= k else ""
```

The pruning is safe: it only discards strings after the first $k$, which are never needed. It also caps the work at roughly $k$ leaves instead of all of them.

The DFS is a preorder traversal of the trie of all strings over `a`, `b`, `c`, with children visited alphabetically; the check `s[-1] != c` cuts exactly the branches whose strings have equal adjacent characters. Leaves at depth $n$ are therefore emitted in lexicographic order and are exactly the happy strings of length $n$. Preorder over an alphabetically ordered trie yields lexicographic order because a string precedes every extension of it and earlier siblings are fully emitted before later ones. So `ans[k-1]` is the $k$-th, and the guard handles a short list.

## Complexity

- Time: $O(k \cdot n)$ with pruning (each emitted string costs $O(n)$ to copy; internal nodes are bounded by the leaves times $n$); without pruning, $O(n \cdot 2^n)$.
- Space: $O(n)$ recursion depth plus $O(k \cdot n)$ for the stored strings.

## Edge cases

- $k$ larger than the number of happy strings - `""`.
- $n = 1, k = 3$ - `"c"`.
- $n = 1, k = 4$ - `""`.
- $k = 1$ - the lexicographically smallest, starting with `a`.
- $n = 10$ - only 1536 strings, still trivial.
