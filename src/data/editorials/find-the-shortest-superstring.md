We must return the shortest string containing every word as a substring, with at most 12 words of length 20 and no word a substring of another. The naive trap is enumerating orders: 12! is roughly 479 million merges. What actually matters about an order is only the overlap between consecutive words, so the search is a travelling-salesman problem over subsets, solved with bitmask DP.

## The key observation

For a fixed order of the words, the shortest merge is obtained by overlapping each word with the previous one as much as possible. Define `g[i][j]` as the length of the longest suffix of `words[i]` that is also a prefix of `words[j]`. Then an order contributes `len(first) + sum(len(next) - g[prev][next])`, so minimizing length is the same as maximizing the total overlap. A DP over `(subset, last word)` captures exactly that.

## Approach

- Precompute `g[i][j]` for every ordered pair by trying overlap lengths from `min(len(a), len(b))` down to `1` and keeping the first match; `g[i][i]` stays `0`.
- Let `dp[mask][j]` be the maximum total overlap of a sequence using exactly the words in `mask` and ending at `j`, with `parent[mask][j]` the predecessor of `j`.
- For each `mask` and each `j` in it, let `prev = mask` without bit `j`; for every `k` in `prev`, relax `dp[mask][j] = max(dp[mask][j], dp[prev][k] + g[k][j])`.
- Pick the final `j` maximizing `dp[full][j]`, then follow `parent` backwards and reverse the order.
- Concatenate `words[order[0]]` with `words[order[t]][g[order[t-1]][order[t]]:]` for each later word.

```text
g[i][j] = longest suffix of words[i] that is a prefix of words[j]
dp = 2^n x n table of 0, parent = -1
for mask in 1..(1<<n)-1:
    for j in mask:
        prev = mask ^ (1 << j)
        for k in prev:
            if dp[prev][k] + g[k][j] > dp[mask][j]:
                dp[mask][j] = dp[prev][k] + g[k][j]
                parent[mask][j] = k
j = argmax dp[full][j]
order = walk parent backwards from (full, j), then reverse
ans = words[order[0]] + concat(words[order[t]][g[prev][next]:] for each step)
return ans
```

By induction on the number of bits, `dp[mask][j]` equals the maximum overlap sum over all orders of the words in `mask` ending at `j`: any such order is an order of `prev` ending at some `k` followed by `j`, and the transition enumerates all of those. Maximizing overlap over full orders therefore minimizes merged length, and the parent chain reconstructs an order attaining it. Appending only the non-overlapping suffix of each word produces a string that contains every word in that order, so its length matches the DP value.

## Complexity

- **Time:** `O(n^2 L^2)` for overlaps plus `O(2^n n^2)` for the DP - about 590k transitions at `n = 12`.
- **Space:** `O(2^n n)` for `dp` and `parent`, plus `O(n^2)` for `g`.

## Edge cases

- One word: the DP has a single state, and the answer is that word.
- No overlaps at all: every order ties, and any concatenation is correct.
- Large overlap chains, e.g. `["catg","atgc"]`: appending `g`-suffixes keeps the merged string minimal.
- Ties in the DP: `argmax` picks one order; any shortest superstring is accepted.
- Full-mask reconstruction always visits every word, since `dp[-1][j]` is only defined for the complete subset.
