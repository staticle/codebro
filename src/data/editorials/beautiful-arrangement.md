We count permutations of `1..n` such that at every 1-indexed position `i` the placed value `j` satisfies `j % i == 0` or `i % j == 0`. With `n <= 15`, naive enumeration is `15!` - about 1.3 trillion permutations - far too many. The saving observation is that most positions accept only a handful of values, so a backtracking search that tries only legal values prunes the tree to a tiny size.

## Approach

Precompute, for every position `i`, the list `match[i]` of values `j` with `j % i == 0 or i % j == 0`. Position 1 accepts everything (every `j` is divisible by 1), but later positions are restrictive - for large `i` only divisors and multiples of `i` qualify.

Then run a depth-first search over positions:

- `dfs(i)` fills position `i`; when `i == n + 1`, a full permutation has been built, so increment the counter.
- For each `j` in `match[i]`, if `j` is unused: mark it used, recurse to `i + 1`, then unmark it.

The used array enforces that each value appears exactly once, and the precomputed lists enforce the divisibility condition.

```text
for i in 1..n:
    match[i] = [j for j in 1..n if j % i == 0 or i % j == 0]

used = [false] * (n + 1)
ans = 0

dfs(i):
    if i == n + 1:
        ans += 1
        return
    for j in match[i]:
        if not used[j]:
            used[j] = true
            dfs(i + 1)
            used[j] = false

dfs(1)
return ans
```

Correctness: the search builds a permutation position by position. Every value placed at position `i` comes from `match[i]`, so the divisibility condition holds at every position; the used array guarantees the result is a permutation. Conversely, any beautiful arrangement makes exactly the choices the search explores at each position, so it corresponds to exactly one root-to-leaf path and is counted exactly once. The count is therefore exact.

## Complexity

- **Time:** `O(S)`, where `S` is the number of nodes in the pruned search tree (proportional to the valid partial arrangements). A loose worst-case bound is `O(n! * n)`, but for `n = 15` there are only 24,679 complete arrangements, so it runs instantly. Precomputing the match lists is `O(n^2)`.
- **Space:** `O(n)` for the used array and recursion, plus `O(n^2)` for the match lists.

## Edge cases

- `n = 1`: only `[1]` - returns `1`.
- `n = 2`: `[1,2]` and `[2,1]` - returns `2`.
- `n = 15`: `24679`, comfortably within 32-bit range.
- Position 1 is unconstrained, so the first level branches over all `n` values; pruning happens deeper.
- Without the match lists (trying every unused value) the search degenerates to `n!` - the precomputation is what makes it fast.
