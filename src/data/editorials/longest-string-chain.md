Given up to 1000 words of at most 16 lowercase letters, a word is a **predecessor** of another if inserting exactly one letter into it (without reordering) produces the second, and we want the length of the longest chain of such relations. The naive trap is to build the predecessor graph and search every chain with plain DFS - the number of paths is exponential. Even a memoized graph search is more machinery than needed, because a word's best chain can be computed in one pass once shorter words are done.

## Approach

Sort the words by length ascending. Let `dp[i]` be the length of the longest chain ending at `words[i]`. Every predecessor of `words[i]` is strictly shorter, so it appears earlier in the sorted order, and we can fill `dp` left to right:

1. Initialize every `dp[i]` to 1 (a single word is a chain).
2. For each `i`, scan every `j < i` and test whether `words[j]` is a predecessor of `words[i]`.
3. If it is, update `dp[i] = max(dp[i], dp[j] + 1)`.
4. Return the maximum entry.

The predecessor test is a single subsequence walk. First require `len(a) + 1 == len(b)`. Then walk `b` left to right with a pointer into `a`, advancing the pointer whenever the characters match. At the end `a` is consumed exactly when `a` is a subsequence of `b`; given the length difference of one, that means `b` is `a` with exactly one extra letter inserted somewhere.

```text
check(a, b):
    if len(a) + 1 != len(b): return false
    i = 0
    for c in b:
        if i < len(a) and a[i] == c: i += 1
    return i == len(a)

sort words by length
dp = [1] * len(words)
for i in 0 .. n-1:
    for j in 0 .. i-1:
        if check(words[j], words[i]):
            dp[i] = max(dp[i], dp[j] + 1)
return max(dp)
```

By induction on the sorted order, `dp[i]` is exact: any chain ending at `words[i]` either is just that word, or has some predecessor `words[j]` as its previous element, and `j < i` because predecessors are shorter. Conversely, appending `words[i]` to the best chain at any predecessor is always valid. So every chain length is considered and none is invented. Words of equal length can appear in any relative order - `check` rejects them by the length test - so sorting only by length is sufficient.

## Complexity

- **Time:** `O(n^2 L)` where `n` is the number of words and `L <= 16` the maximum length - the nested pair loop with an `O(L)` check. With `n = 1000` that is about 16 million character comparisons.
- **Space:** `O(n)` for `dp` (plus the sort).

## Edge cases

- A single word: `dp` has one entry and the answer is 1.
- No predecessor relations, e.g. `["abcd", "dbqca"]`: the answer is 1 - a single word is a valid chain.
- Duplicate words: equal lengths never chain, so duplicates do not extend each other.
- All words chain, e.g. `["xb", "xbc", "cxbc", "pcxbc", "pcxbcf"]`: the answer is 5.
- Words of length 16 at the top of the input bound - the `O(L)` check stays cheap.
