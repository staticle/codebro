Given distinct positive candidates and a target, list every multiset of candidates summing to the target; each candidate may be reused without limit, and combinations differing only in order are the same. The naive recursion over "pick any candidate next" produces every permutation - `[2, 3]` and `[3, 2]` - and blows up on duplicates. The fix is to impose a canonical order: always pick the next candidate from the current index onward. After sorting, each multiset has exactly one such non-decreasing index sequence.

## Approach

Sort the candidates. Run a depth-first search carrying the current index `i`, the remaining sum `s`, and a path:

- `s == 0`: the path is a complete combination; append a copy.
- `s < candidates[i]`: every candidate still available is at least `candidates[i]`, so the remaining sum can never be hit - prune.
- Otherwise try every `j >= i`: push `candidates[j]`, recurse with the *same* index `j` (this is what allows reuse), then pop.

```text
sort(candidates)
ans = []
path = []
dfs(i, remain):
    if remain == 0:
        ans.append(copy(path))
        return
    if remain < candidates[i]:
        return
    for j from i to len(candidates) - 1:
        path.push(candidates[j])
        dfs(j, remain - candidates[j])
        path.pop()
dfs(0, target)
return ans
```

The invariant is that `path` is a non-decreasing (by index) sequence summing to `target - remain`, and every element chosen at or after the current call has index `>= i`. Hence no permutation is generated: the index sequence of a multiset is unique. Completeness follows by induction on `remain`: for any valid continuation starting with `candidates[j]`, the branch `j` of the loop recurses with exactly the right state. Soundness is immediate from the base case, which only fires at sum `target`. The prune is safe because all future picks are `>= candidates[i]`, so a smaller remaining sum can never be filled.

## Complexity

- **Time:** exponential in the worst case - proportional to the size of the search tree, whose depth is at most `target / min(candidates)`; the prune keeps it small for the stated test limits.
- **Space:** `O(target / min(candidates))` for the recursion and path, plus the output.

## Edge cases

- No combination exists (e.g. `candidates = [2]`, `target = 1`): the prune fires immediately and the result is empty.
- A candidate equal to the target: the one-element combination is produced.
- Repeated use of a single candidate: `[2,2,2,2]` for target `8`.
- Distinct candidates guarantee no duplicate combinations beyond the ordering fix.
