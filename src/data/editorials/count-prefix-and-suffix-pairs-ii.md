Given a list of `words`, count the index pairs `i < j` where `words[i]` is both a prefix and a suffix of `words[j]`. There can be `10^5` words and `5 * 10^5` characters in total, so the pairwise check - compare each earlier word against each later one, twice - is far too slow: it is quadratic in the number of words before the length factor even appears. The trap is treating the two conditions separately, which forces two independent string comparisons per pair.

## The key observation

A word `w` of length `k` is both a prefix and a suffix of `s` exactly when `w` equals the first `k` characters of `s` and also the last `k` characters of `s`. That is the same as saying the sequence of character pairs `(w[0], w[k-1]), (w[1], w[k-2]), ...` equals the first `k` pairs of `s` read the same way: `(s[0], s[L-1]), (s[1], s[L-2]), ...`. So instead of two string comparisons, index words by this outside-in pair sequence in a trie.

## Approach

- Build a trie whose edges are labeled by a pair `(front char, back char)`, and give each node a counter `cnt` of words that end there.
- Process `words` in order. For a word `s` of length `L`, walk `zip(s, reversed(s))` - the pairs `(s[0], s[L-1]), (s[1], s[L-2]), ...` - one trie edge at a time.
- At each node reached after `d` pairs, add `node.cnt` to the answer: those are earlier words of length `d` whose pair sequence matches, i.e. words that are both prefix and suffix of `s`.
- Only after the walk, increment `cnt` at the final node. Counting before inserting is what enforces `i < j`.

```text
trie = node with empty children
ans = 0
for s in words:
    node = trie
    for (a, b) in zip(s, reversed(s)):
        if (a, b) not in node.children:
            node.children[(a, b)] = new node
        node = node.children[(a, b)]
        ans += node.cnt
    node.cnt += 1
return ans
```

The invariant is that after any prefix of the input has been processed, a node at depth `d` has `cnt` equal to the number of processed words of length exactly `d` whose pair sequence is that path. A word of length `d` is completely determined by its pair sequence, so this is exactly the number of processed words whose first `d` and last `d` characters match those of any string that walks through the node. When `s` is walked, the sum over depths therefore counts each earlier word `w` once for every `(w, s)` pair with `i < j` satisfying both conditions - different lengths of `w` land at different depths, so no pair is missed or double-counted.

## Complexity

- **Time:** `O(sum of lengths)` - each word's pairs are walked once and each trie edge is created once.
- **Space:** `O(sum of lengths)` for the trie in the worst case, plus the counters.

## Edge cases

- Equal words: an earlier copy is a prefix and suffix of a later one, and multiplicities are counted through `cnt`.
- Single-character words: the only pair is `(c, c)`, so `"a"` matches `"aba"` exactly once, at depth 1.
- One word nested at several depths: `"a"` and `"aba"` both match inside `"ababa"`, and both depths contribute.
- Words longer than every earlier word: depths past the earlier words add zero.
- Repeated characters inside a word do not matter; the trie path is positional, not a set.
- All words identical: every pair `i < j` counts, so the answer is `n * (n - 1) / 2`.
