Given an array that may contain duplicates, return every distinct permutation, in any order. With $n \le 8$ there are at most $8! = 40320$ index orderings, which is small, but with many duplicates a huge fraction of them produce the same value sequence. The naive trap is to generate all index permutations and deduplicate with a set - it works at this size, but it does redundant work and hides the real question, which is how to make each distinct permutation arise exactly once.

## Approach

Sort the array first, so equal values sit next to each other. Then build the answer position by position: `t[i]` is the value chosen for position `i`, and `vis[j]` records whether index `j` has been used.

At position `i`, try every index `j`, skipping it when:

- `vis[j]` - the index is already used;
- `j > 0 and nums[j] == nums[j-1] and not vis[j-1]` - `nums[j]` duplicates an equal value that has not been used yet.

The second rule says: among equal values, always use them left to right. If `nums[j-1]` is still unused, then any permutation that would place `nums[j]` here is already produced by the path that placed `nums[j-1]` at this position instead - the two values are indistinguishable.

When `i == n`, a full copy of `t` is recorded.

```text
sort(nums)
ans = [], t = array(n), vis = array(n, false)
dfs(i):
    if i == n:
        ans.append(copy(t))
        return
    for j in 0..n-1:
        if vis[j]: continue
        if j > 0 and nums[j] == nums[j-1] and not vis[j-1]: continue
        t[i] = nums[j]
        vis[j] = true
        dfs(i+1)
        vis[j] = false
dfs(0)
return ans
```

Every leaf uses each index exactly once, so it is a permutation. Distinctness: suppose two different index paths produce the same value sequence and look at the first position where they pick different indices `a < b` with `nums[a] == nums[b]`. At that moment both are unused, and after sorting equal values are adjacent, so the path choosing `b` violates the duplicate rule - its equal-valued predecessor is unused. Completeness: every distinct value sequence has a path that at each position takes the leftmost unused index holding the needed value, and that path never violates the rule. So the leaves are in bijection with the distinct permutations.

## Complexity

- **Time:** $O(P \cdot n)$ where $P \le n!$ is the number of distinct permutations, plus $O(n \log n)$ sorting; copying each result costs $O(n)$.
- **Space:** $O(n)$ recursion depth and bookkeeping, plus the output.

## Edge cases

- All values equal, e.g. `[1,1,1]`: exactly one permutation.
- `n = 1`: a single permutation.
- Negative values: sorting handles them; nothing depends on sign.
- Two values mixed, e.g. `[1,1,2]`: three permutations, not six.
