We have `m` students and `m` mentors, each with `n` binary answers, and must pair them one-to-one to maximize the total number of matching answers. The trap is greedy: assigning each student their currently best mentor can steal that mentor from a student who needs it more. Since `m <= 8`, the search space of pairings is at most `8! = 40320`, small enough to enumerate.

## Approach

Precompute `g[i][j]`, the compatibility of student `i` with mentor `j`, by comparing answers position by position. Then backtrack over students in order, trying every mentor not yet used, accumulating the score, and recording the best complete assignment.

```text
g[i][j] = count of k with students[i][k] == mentors[j][k]
vis[m] = false
ans = 0

dfs(i, score):
    if i == m:
        ans = max(ans, score)
        return
    for j in 0 .. m-1:
        if not vis[j]:
            vis[j] = true
            dfs(i + 1, score + g[i][j])
            vis[j] = false
```

The invariant at the entry of `dfs(i, score)` is that `vis` marks exactly the mentors assigned to students `0..i-1`, and `score` is the sum of their compatibility scores. The loop tries every remaining mentor for student `i`, restoring `vis` afterwards, so the recursion tree has one leaf per complete pairing and each leaf's score is that pairing's exact total; maximizing over leaves is therefore optimal. No pruning is needed at this size - the tree is tiny. The same search can be memoized on a bitmask of used mentors, but enumeration is already fast enough and simpler to read.

## Complexity

- **Time:** $O(m^2 n)$ to build the score table plus $O(m \cdot m!)$ for the backtracking, which visits every partial permutation.
- **Space:** $O(m^2)$ for the table and $O(m)$ recursion depth.

## Edge cases

- `m = 1`: the only pairing is returned.
- All-zero students against all-one mentors score 0.
- Identical answer rows make every pairing score the same, so any permutation is optimal.
- Ties need no special handling - only the maximum sum is returned.
- Different students can prefer the same mentor; the `vis` array is what forces the assignment to be one-to-one.
