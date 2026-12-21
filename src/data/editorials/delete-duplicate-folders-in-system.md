Paths describe a folder tree, and two folders are identical when they contain the same non-empty set of identical subfolders with the same structure. We must delete (once) every folder identical to another and return the remaining paths. The trap is deleting iteratively: after one deletion new folders may become identical, but the problem says deletion runs only once, so marks must be decided on the original tree. Comparing folders pairwise by walking them is also far too slow.

## The key observation

A folder is fully characterized by the multiset of `(child name, child structure)` pairs. If each node gets a *signature* string built recursively - `name(childSignature)` for every child, sorted and concatenated - then two folders are identical exactly when their signatures are equal. This is a canonical form computed in one post-order pass with a hash map from signature to the first node that produced it.

## Approach

1. Build a trie from the paths.
2. Post-order DFS: a leaf returns `""` and is deliberately not registered - two empty folders have no identical *non-empty* subfolder set, and marking them would delete all but one empty folder. An internal node concatenates sorted `name(childSig)` pieces, then looks the result up: on a hit, mark both the stored node and this node deleted; otherwise store this node under the signature.
3. Second DFS: collect the current path for every non-deleted node, skipping a deleted node's entire subtree.

```text
dfs(node):
    if node has no children: return ""
    subs = [name + "(" + dfs(child) + ")" for each child]
    s = join(sorted(subs))
    if s in seen: node.deleted = seen[s].deleted = true
    else: seen[s] = node
    return s

dfs2(node):
    if node.deleted: return
    if path not empty: ans.append(path)
    for each child: path.push(name); dfs2(child); path.pop()
```

Correctness: by induction on height, a node's signature encodes exactly its subtree up to renaming of ancestors - equal signatures mean isomorphic subtrees with equal names at every level, which is the definition of identical folders. Marking both nodes on a hit flags every member of an equivalence class, not just later ones. The second pass deletes subtrees wholesale, and because marks were frozen before deletion, folders that merely become identical afterwards survive.

## Complexity

- **Time:** with $N$ folder nodes and maximum depth $D$, each signature contains its whole subtree, so total signature size is $O(N \cdot D)$; sorting adds a logarithmic factor, giving $O(N \cdot D \log N)$ worst case.
- **Space:** $O(N \cdot D)$ for the signature map and trie in the worst case, usually much less.

## Edge cases

- A chain with no duplicates returns every path.
- Identical subtrees at different depths are caught, e.g. `/a/b/x` and `/w` both containing an empty `y`.
- If every top-level folder is marked, the answer is empty.
- A marked parent hides a unique child: the whole subtree is skipped.
- Two empty folders are not duplicates, matching the "non-empty set" rule.
- Sibling order in the input does not matter because signatures are sorted.
