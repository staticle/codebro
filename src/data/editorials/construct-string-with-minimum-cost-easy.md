Given `target`, a list of `words` and a matching list of `costs`, find the cheapest way to concatenate words (reusing them freely) into exactly `target`, or -1. `target` has up to 2000 characters and there are at most 50 words. The naive trap is plain recursion over positions: matching every word at every position and branching on each match is exponential in the number of segments. The overlap structure of the words is what a trie compresses.

## Approach

Insert every word into a trie, storing at each terminal the minimum cost among words ending there (duplicates can have different costs). Then memoize `dfs(i)` = minimum cost to build `target[i:]`, with `dfs(n) = 0`. Starting at position `i`, walk the trie following `target[i], target[i+1], ...`: at every node with a finite stored cost, the word `target[i..j]` can be used for `cost + dfs(j+1)`. If the next character has no trie child, no word extends further, so stop early. Take the minimum over all candidates; memoizing per `i` makes each state computed once.

```text
trie = root node with cost = infinity
for (word, cost) in zip(words, costs):
    node = trie
    for c in word:
        node = node.child(c) or new node
    node.cost = min(node.cost, cost)

memo = {}
dfs(i):
    if i >= len(target): return 0
    if i in memo: return memo[i]
    ans = infinity
    node = trie
    for j in i..len(target)-1:
        node = node.child(target[j])
        if node is null: break
        ans = min(ans, node.cost + dfs(j + 1))
    memo[i] = ans
    return ans

ans = dfs(0)
return ans if ans < infinity else -1
```

`dfs(i)` returns the minimum cost over all segmentations of `target[i:]`: any such segmentation begins with some word equal to a prefix `target[i..j]`, which is a terminal on the trie walk, followed by a segmentation of the remainder summarized by `dfs(j+1)`; conversely every terminal followed by an optimal suffix is a valid segmentation. The minimum over the walk is therefore exact, and memoization is safe because the result depends only on `i`. The early break is safe because a missing child means no word has that prefix. `dfs(n) = 0` anchors the empty suffix, and -1 is returned when no finite cost exists.

## Complexity

- **Time:** `O(n^2 + total word length)` worst case - `n` memoized states, each walking at most `n` trie nodes.
- **Space:** `O(n + total word length)` for the memo and the trie.

## Edge cases

- Duplicate words with different costs: the trie keeps the smaller one.
- No segmentation exists: `ans` stays infinite and -1 is returned.
- One word equal to `target`: the answer is that word's cost.
- A word longer than the remaining suffix simply fails the walk.
- Large costs: the sentinel must exceed the maximum possible total (`2000 * 10^5`), so `1 << 29` is safe in 32 bits.
- Overlapping words that share a prefix are all visited in a single walk.
