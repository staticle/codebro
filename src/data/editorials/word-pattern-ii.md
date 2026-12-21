You are given a `pattern` of lowercase letters and a string `s`, and must decide whether `s` can be cut into non-empty pieces, one per pattern character, so that the mapping is a bijection: the same character always produces the same piece, and two different characters never produce the same piece. Both inputs are at most 20 long, so an exponential search is affordable, but only if it is pruned. The naive trap is to greedily assign the shortest (or longest) prefix, or to forget injectivity - `pattern = "ab"`, `s = "aa"` must be false even though both letters could individually match a non-empty piece.

## Approach

Backtrack over the pair `(i, j)`: `i` characters of the pattern and `j` characters of `s` have been consumed. Keep a map `d` from pattern character to its assigned word and a set `used` of assigned words. If both indices reach the end, the match is complete. If either runs out first, or the remaining string is shorter than the remaining pattern (`n - j < m - i`, since every pattern character needs at least one character), fail immediately.

Otherwise, for every split point `k` from `j` to `n - 1`, let `t = s[j..k]` be the candidate word for `pattern[i]`:

- If `pattern[i]` is already mapped, the only allowed choice is its existing word; recurse only when `t` equals it.
- If it is unmapped and `t` is not already used by another character, assign it, recurse, and undo the assignment on failure.

```text
dfs(i, j):
    if i == m and j == n: return true
    if i == m or j == n or n - j < m - i: return false
    for k from j to n - 1:
        t = s[j..k+1]
        if d[pattern[i]] == t and dfs(i + 1, k + 1): return true
        if pattern[i] not in d and t not in used:
            d[pattern[i]] = t; used.add(t)
            if dfs(i + 1, k + 1): return true
            used.remove(t); d.remove(pattern[i])
    return false
```

The invariant is that at every call `d` is an injective partial mapping consistent with the pieces chosen so far: `pattern[0..i)` maps exactly onto the first `j` characters of `s`. The loop enumerates every possible length for the next word, so any complete valid mapping is followed - its word for `pattern[i]` is one of the prefixes `s[j..k]`, and at that point it is either already assigned (first branch) or new and unused (second branch). The pruning is safe because each remaining pattern character still needs at least one character, and a failure only backtracks over choices that provably cannot complete.

## Complexity

- **Time:** `O(n^m)` in the worst case - at each of the `m` pattern positions up to `n` split points are tried, though the length pruning cuts many branches early.
- **Space:** `O(n + m)` - the recursion is `m` deep, and the mapping plus used set hold at most `O(n)` characters in total.

## Edge cases

- `pattern` longer than `s`: impossible, rejected by the length prune.
- A single pattern character: it takes the whole string, so any non-empty `s` matches.
- Repeated pattern characters (`"aaaa"`): every occurrence must reuse the same word.
- Repeated substrings in `s` for different pattern characters: rejected by the `used` set.
- Both strings exhausted at the same time is the only accepting state.
