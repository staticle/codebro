Split the array into contiguous blocks, each of which is either two equal elements, three equal elements, or three consecutive increasing elements. The question is whether at least one such partition exists. The naive trap is plain backtracking: at each position there are up to three choices, so without memoization the recursion is exponential. But the only state that matters is where the next block starts.

## Approach

The reference defines `dfs(i)` = the suffix `nums[i..]` has a valid partition, memoized with `@cache`. From `i` it checks which blocks can start there: `a` = a pair of equal elements, `b` = a triple of equal elements, `c` = a triple of consecutive increasing elements. Then it tries the pair (`a and dfs(i+2)`) or either triple (`(b or c) and dfs(i+3)`). An index at or past the end is success.

```text
memo = {}
dfs(i):
    if i >= n: return true
    if i in memo: return memo[i]
    a = i+1 < n and nums[i] == nums[i+1]
    b = i+2 < n and nums[i] == nums[i+1] == nums[i+2]
    c = i+2 < n and nums[i+1]-nums[i] == 1 and nums[i+2]-nums[i+1] == 1
    memo[i] = (a and dfs(i+2)) or ((b or c) and dfs(i+3))
    return memo[i]
return dfs(0)
```

Invariant: `dfs(i)` returns true iff `nums[i..]` admits a valid partition. The base case is the empty suffix, which is trivially partitionable. Otherwise the first block must begin at `i` and has length exactly 2 or 3 with one of the three allowed shapes, so trying exactly those options and recursing on the remainder is complete. Memoization only caches identical subproblems - there is a single call per index - so it changes the running time, not the answer.

## Complexity

- **Time:** $O(n)$ - each of the $n+1$ suffix states is computed once with constant work.
- **Space:** $O(n)$ for the memo; the Rust reference uses a bottom-up `dp` array instead, avoiding recursion depth.

## Edge cases

- `[1,1]` is one valid pair, returns true.
- `[1,1,1]` succeeds only through the triple-equal path (the pair leaves a lonely element).
- `[1,2,3]` is a valid consecutive triple.
- `[1,1,1,2]` has no valid partition: the pair leaves `[1,2]`, the triple leaves `[2]`.
- Overlapping options like `[1,1,1,1]` need the pair-pair split to succeed.
- A recursive solution on $10^5$ elements can hit Python's recursion limit; the iterative right-to-left DP is the stack-safe version.
