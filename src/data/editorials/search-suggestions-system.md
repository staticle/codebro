After each typed character we must return up to three products that start with the typed prefix, choosing the lexicographically smallest ones, and an empty list once no product matches. Products can be long and numerous, so re-filtering and re-sorting the whole list at every keystroke repeats a lot of work.

## The key observation

Sort `products` once. For any prefix, the matching products form a contiguous block of the sorted array, and the answer is the first three of that block. A trie built over the sorted words can maintain exactly those first three at every node.

## Approach

Sort the products. Insert each word into a trie; at every node along the word's path, append the word's index to that node's list if the list has fewer than three entries. Because insertion follows sorted order, each node keeps the three smallest words passing through it. Then walk `searchWord` down the trie: after consuming character `i`, the node's list is the answer for that prefix. If the next child is missing, no word has that longer prefix, so the remaining answers stay empty.

```text
sort products
root = new trie node
for i, w in products:
    node = root
    for c in w:
        if node.children[c] is null:
            node.children[c] = new trie node
        node = node.children[c]
        if len(node.words) < 3:
            node.words.append(i)

ans = []
node = root
for c in searchWord:
    if node.children[c] is null:
        break
    node = node.children[c]
    ans.append([products[i] for i in node.words])
while len(ans) < len(searchWord):
    ans.append([])
return ans
```

The invariant is that a node reached by prefix `p` holds the indices of the first three sorted products with prefix `p`. Sorted insertion guarantees words arrive in increasing order, so the first three appended are the smallest, and the `len < 3` guard keeps exactly those. During the query walk, the trie path for prefix `p` exists exactly when some product starts with `p`, so a missing child means every longer prefix also has no match. Every stored index is a genuine prefix match, and no smaller match can be omitted because any smaller word would have been inserted earlier and stored first.

## Complexity

- **Time:** `O(P log P * L)` for sorting (`P` products of length up to `L`), `O(S)` to build the trie where `S` is the total length of all products, and `O(|searchWord|)` for the query, plus the output.
- **Space:** `O(S)` trie nodes in the worst case, each storing at most three indices.

## Edge cases

- Fewer than three matches for a prefix: return all of them.
- No match at some prefix: that entry and every later entry are empty.
- `searchWord` longer than every product: the walk stops at the first missing edge.
- A single product: every prefix of it suggests that product, longer prefixes suggest nothing.
- Products sharing a long prefix: the sorted first three are stored once at the shared nodes instead of rescanning the list per keystroke.
- The same prefix repeated by many words: the cap of three keeps memory per node constant.
