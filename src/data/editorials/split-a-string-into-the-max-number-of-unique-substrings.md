Split `s` into as many non-empty contiguous pieces as possible, all pairwise distinct. With `n <= 16`, the number of ways to place cuts is $2^{n-1} \le 32768$ - small enough to enumerate exhaustively, which is exactly what the reference does, with pruning.

The naive trap is a greedy split (take the shortest new piece each time): on `"ababccc"` it gets stuck early because a short piece taken now may block a longer unique one later. Optimality requires trying alternatives, and the exponential bound is what makes that acceptable.

## Approach

- Maintain a set `st` of pieces in the current split, and the best count `ans`.
- `dfs(i)` considers the suffix starting at `i`.
- Prune: if `len(st) + (n - i) <= ans`, no completion can beat `ans` - each remaining character can contribute at most one piece - so return.
- If `i == n`, the split is complete: update `ans = max(ans, len(st))`.
- Otherwise try every end `j` from `i+1` to `n`: if `s[i:j]` is not in `st`, add it, recurse at `j`, then remove it (backtracking).

```text
ans = 0
st = {}
dfs(i):
    if len(st) + (n - i) <= ans: return
    if i == n:
        ans = max(ans, len(st))
        return
    for j in i+1 .. n:
        sub = s[i:j]
        if sub not in st:
            st.add(sub)
            dfs(j)
            st.remove(sub)
dfs(0)
return ans
```

The search tree enumerates every sequence of cut positions: at each node, each child extends the current prefix by one specific piece, and the set membership test exactly enforces that all pieces are distinct. Every valid split corresponds to one root-to-leaf path, and the leaf value is its number of pieces, so the maximum taken over leaves is the optimum. The pruning is safe because the remaining `n - i` characters can form at most `n - i` more pieces, so `len(st) + (n - i)` is an upper bound on any completion; discarding branches whose bound does not exceed the incumbent cannot discard a better solution.

## Complexity

- **Time:** $O(n \cdot 2^n)$ in the worst case - at most $2^{n-1}$ splits, each piece built in $O(n)$ - and pruning makes the typical case much smaller.
- **Space:** $O(n)$ for the recursion stack and the set (at most `n` pieces).

## Edge cases

- `"aa"`: the second `a` cannot be a separate unique piece, so the answer is 1.
- `"aba"`: the split `"ab" + "a"` gives 2.
- `"ababccc"`: 5 (`a`, `b`, `ab`, `c`, `cc`).
- All characters distinct: the whole string splits into `n` pieces.
- Single character: 1.
- The pruning compares against `ans` with `<=`, so it only cuts branches that cannot strictly improve.
