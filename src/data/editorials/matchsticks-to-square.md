Decide whether all sticks can be partitioned into four groups of equal sum. Each stick is used exactly once and cannot be broken, so this is an exact partition problem. The bound of 15 sticks is the key: `4^15` assignments is too many to brute force blindly, but with symmetry pruning a backtracking search is comfortably fast. Naive traps are greedily placing each stick on the currently shortest side (which fails on ordinary inputs) and forgetting the two cheap rejections - the total must divide by four, and no stick may be longer than a side.

## Approach

Backtrack over sticks into four side sums, with three prunings.

- Compute the total; if it is not divisible by 4, or `total/4` is smaller than the longest stick, return false.
- Sort sticks descending: big sticks are placed first, so impossible branches fail immediately.
- `edges[0..3]` hold the current length of each side. DFS places stick `u`.
- For each side `i`, skip it when `i > 0` and `edges[i-1] == edges[i]` - equal-length sides are interchangeable, so this is the same branch. Add the stick only if the side stays within the target, then recurse.
- Placing all sticks succeeds.

```text
target, rem = divmod(sum(matchsticks), 4)
if rem != 0 or target < max(matchsticks): return false
sort matchsticks descending
edges = [0,0,0,0]

dfs(u):
    if u == len(matchsticks): return true
    for i in 0..3:
        if i > 0 and edges[i-1] == edges[i]: continue
        edges[i] += matchsticks[u]
        if edges[i] <= target and dfs(u+1): return true
        edges[i] -= matchsticks[u]
    return false

return dfs(0)
```

The DFS enumerates assignments of sticks to sides, capped at the target. The symmetry skip loses no solution: when two sides have equal length, swapping their contents maps any completion of one to a completion of the other, so one representative suffices. If a partition into four equal sides exists, its assignment, modulo side permutation, is explored, and the cap never rejects it. Sorting changes only the order of exploration, not the set of assignments considered.

## Complexity

- **Time:** `O(4^n)` worst case - `n` sticks and four sides - with the symmetry and capacity prunings making it far smaller in practice.
- **Space:** `O(n)` recursion depth, plus the sort.

## Edge cases

- Total not divisible by 4: false.
- One stick longer than the target: false even when the sum divides.
- Fewer than 4 sticks: rejected by the two checks.
- `[1,1,2,2,2]`: true, using sides `2` and `1+1`.
- Many equal sticks: the symmetry skip removes most duplicate branches.
- Large stick values: sums fit in 64-bit, but fixed-width languages should use a wide integer.
