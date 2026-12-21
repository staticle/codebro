We have up to 20 rods, each usable at most once, and want two supports of equal height built from disjoint rods, maximizing that height. This is a partition problem with a twist: rods need not be split evenly between the sides - one side can temporarily be much taller - and the answer is the common height, not the total. The naive trap is enumerating the `3^n` assignments of each rod to left, right, or unused: at `n = 20` that is over three billion cases. Another trap is looking only for two disjoint subsets of equal sum without tracking how the imbalance evolves. A DP over the difference between the supports collapses both.

## The key observation

What matters about the rods placed so far is only the difference `j` between the two support heights, plus how much matched height has already been secured. Define `dfs(i, j)` as the maximum additional matched height obtainable from rods `i..n-1` when the current difference is `j` (absolute). At the end, the difference must be zero; otherwise the supports cannot be equal.

For rod `r`, there are three choices:

- Skip it: `dfs(i+1, j)`.
- Put it on the taller support: the difference becomes `j + r`, with no new matched height: `dfs(i+1, j + r)`.
- Put it on the shorter support: it first closes `min(j, r)` of the gap - that much becomes matched - and the remaining difference is `|j - r|`: `dfs(i+1, |j - r|) + min(j, r)`.

## Approach

```text
memo = {}
dfs(i, j):
    if i == n: return 0 if j == 0 else -infinity
    if (i, j) in memo: return memo[(i, j)]
    best = max(dfs(i + 1, j), dfs(i + 1, j + r[i]))
    best = max(best, dfs(i + 1, abs(j - r[i])) + min(j, r[i]))
    memo[(i, j)] = best
    return best
return dfs(0, 0)
```

## Correctness

The invariant is that `dfs(i, j)` returns the maximum matched height achievable from the remaining rods, given an existing difference `j` between the supports. Every assignment of the remaining rods falls into exactly one of the three branches: unused, on the currently taller side, or on the currently shorter side. In the third branch, `min(j, r)` is precisely the height by which the shorter support rises toward the taller one, and `|j - r|` is the new difference - if the rod overshoots, the sides swap roles but the absolute difference is still correct. The base case accepts only a zero difference, which is exactly the condition for equal supports. By induction over `i`, the maximum over the branches equals the optimum, and `dfs(0, 0)` is the tallest equal-support height, or `-infinity` promoted to 0 by the caller when impossible (returning 0 is the specified no-support answer).

## Complexity

- **Time:** `O(n · S)` states, each `O(1)`, where `S = sum(rods) <= 5000` bounds the difference - about 100k states.
- **Space:** `O(n · S)` for memoization, `O(n)` additional recursion depth.

## Edge cases

- One rod: no equal support is possible, answer 0.
- `[1, 2]`: the difference can never return to zero, answer 0.
- Duplicate rods such as `[1, 1]`: one goes on each side, answer 1.
- All rods equal with even count: half on each side.
- Odd total sum: still handled - the difference simply cannot reach zero with all rods, but a subset may.
- Very large rods relative to the current difference: the `abs` branch flips the taller side correctly.
