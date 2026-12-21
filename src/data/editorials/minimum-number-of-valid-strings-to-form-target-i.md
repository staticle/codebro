A valid string is any prefix of a word in `words`; cover `target` by concatenating the fewest valid strings. With `target` up to 5000 characters the traps are greedy longest-match (a long first piece can leave an impossible remainder) and exponential segmentation search. The two pieces of structure needed are a fast "which prefixes of `target` starting here are valid" query and a DP over positions.

## The key observation

A trie of `words` answers that query in one walk: following `target[i], target[i+1], ...` from the root visits exactly the strings that are prefixes of some word - no terminal marks needed, because every node on the path is itself a valid prefix. Then `dfs(i)`, the minimum number of pieces for `target[i..]`, depends only on `i`.

## Approach

- Insert every word into a trie.
- `dfs(i)`: 0 if `i == n`. Otherwise walk the trie from the root along `target[i..]`; after each successful step to `j`, try `1 + dfs(j+1)`; stop at the first missing child. Memoize the minimum.
- Return `dfs(0)`, or -1 if it is infinity.

```text
trie = insert all words
dfs(i):
    if i == n: return 0
    if memo[i] is set: return memo[i]
    node = trie; best = inf
    for j in i..n-1:
        node = node.child[target[j]]
        if node is null: break
        best = min(best, 1 + dfs(j + 1))
    memo[i] = best
    return best
ans = dfs(0)
return ans if ans < inf else -1
```

The walk stops at the longest prefix of `target[i..]` that is a prefix of some word, and every node before that point corresponds to a valid first piece - in fact these are all valid pieces starting at `i`, because valid pieces are precisely prefixes of words, i.e. trie paths. So the loop enumerates exactly every possible first piece, and since each continuation starts strictly later, induction on `i` from `n` downward shows `dfs(i)` is the optimal cover length. Memoization is sound because the state is only `i`.

## Complexity

- **Time:** `O(S + n * L)` where `S` is the total word length and `L` the maximum word length - at worst `O(n^2)` = 25M steps for `n = 5000`. The II version raises `n` to 5e4 and must replace this walk.
- **Space:** `O(S)` for the trie plus `O(n)` for the memo.

## Edge cases

- A character that no word prefix offers at some position: the walk breaks immediately, `dfs` returns infinity, and the answer is -1 (for example `target = "xyz"`).
- One word equal to the whole target: 1.
- `target` of length 1.
- Words longer than `target`: the walk is limited by `n`.
- Pieces may end inside words - validity is about prefixes, not whole words - and they simply concatenate.
- Overlapping or repeated pieces are allowed; the DP considers all of them.
