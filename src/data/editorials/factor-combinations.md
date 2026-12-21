We want every multiset of integers in `[2, n - 1]` whose product is `n`, with `n` as large as $10^7$. The naive recursion "pick any divisor, recurse on the quotient" is wrong in two ways: it emits permutations such as `[2, 6]` and `[6, 2]` as different answers, and it emits the trivial `[n]`. Both problems disappear with one rule: factors are chosen in non-decreasing order.

## The key observation

If a combination is kept sorted, it has exactly one generation path: at each step, the next factor is at least the previous one. So the search state is `(remaining, smallest allowed factor)`, and every valid combination is produced exactly once.

## Approach

Run a DFS with the current remaining value and a minimum factor `i`, plus a path `t`. If the path is non-empty, `t + [remaining]` is a valid combination - the path already has one factor, so the result has at least two, and all factors are at least 2 - so emit it. Then try every `j` from `i` while `j * j <= remaining`: if `j` divides `remaining`, push `j`, recurse on `remaining / j` with minimum `j`, and pop.

The loop bound `j * j <= remaining` avoids duplicates: a split whose smaller factor exceeds the square root is the same split seen with the factors reversed. The terminal emit covers leaving `remaining` whole, which is why the loop never needs to consider `j = remaining`. Starting at `i = 2` excludes factor `1`, and the `t` guard excludes `[n]`.

```text
ans = []
path = []
dfs(remaining, i):
    if path is not empty:
        ans.append(path + [remaining])
    j = i
    while j * j <= remaining:
        if remaining % j == 0:
            path.push(j)
            dfs(remaining / j, j)
            path.pop()
        j += 1
dfs(n, 2)
return ans
```

Every emitted list has non-decreasing factors, product `n`, length at least two, and all factors in `[2, n - 1]`. Conversely, take any valid sorted combination `f1 <= ... <= fk`. At the state holding `[f1, ..., fi]`, the next factor satisfies `f(i+1)^2 <= f(i+1) * ... * fk` because every later factor is at least `f(i+1)`, so the loop reaches `j = f(i+1)` and recurses; induction delivers the combination when the remaining value is `fk`. Sortedness makes the path unique, so there are no duplicates.

## Complexity

- **Time:** `O(sqrt(n))` for the top-level scan plus the work over the recursion tree; each node scans up to the square root of its remainder. With `k` combinations of length at most `log2 n`, a safe bound is `O(k * sqrt(n) * log n)`, far smaller in practice because every visited remainder divides `n`.
- **Space:** `O(log n)` recursion depth and path, plus the output.

## Edge cases

- `n = 1` or a prime: no loop iterations and no emit, so `[]`.
- `n = 4`: the only answer is `[2, 2]`, produced after pushing `2` and emitting the remaining `2`.
- Perfect powers such as `8`: `[2, 4]` and `[2, 2, 2]`, both sorted.
- Highly composite `n`: many combinations, each still produced once.
- `n` itself never appears as an inner factor, because the loop stops at the square root and the terminal emit is the only place the remainder is appended.
