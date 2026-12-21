Given an undirected tree and directed guesses of the form "`u` is the parent of `v`", count the nodes that, when chosen as root, make at least `k` guesses correct. Up to $10^5$ nodes and guesses: evaluating each candidate root with a fresh DFS is $O(n^2)$ - the trap. Since every guess is an edge of the tree, only the parent-child orientation matters.

## The key observation

Re-rooting a tree across a single edge flips the orientation of exactly that edge and nothing else: the tree splits into two sides, and only the crossing edge reverses. So if the number of correct guesses is known for one root, it is known for each neighbor in $O(1)$: subtract the guess in the old direction and add the guess in the new one.

## Approach

- Build the adjacency list and store guesses in a hash map keyed by the ordered pair `(u, v)`.
- Root the tree at `0` and run `dfs1`, summing the guesses that match the away-from-root orientation of each edge. This yields `cnt`, the score for root `0`.
- Run `dfs2`: at each node, count it if `cnt >= k`, then for every child `j` remove `gs[(i, j)]` and add `gs[(j, i)]`, recurse, and undo the change.

```text
gs = Counter of (u, v) for guesses
cnt = 0
dfs1(0, -1)              // add gs[(i, j)] for every child j
ans = 0
dfs2(0, -1):
    ans += (cnt >= k)
    for child j of i:
        cnt -= gs[(i, j)]
        cnt += gs[(j, i)]
        dfs2(j, i)
        cnt -= gs[(j, i)]
        cnt += gs[(i, j)]
```

`dfs1` is correct because for root `0` an edge `{i, j}` is oriented `i -> j` exactly when `j` is explored from `i`, and the map counts exactly the guesses agreeing with that orientation. The invariant of `dfs2` is that on entry `cnt` is the number of true guesses for root `i`. Moving the root to child `j` reverses only `{i, j}`, so the two lookups adjust `cnt` exactly, and the undo restores the invariant for the next sibling. By induction every node is scored correctly, hence `ans` counts precisely the roots with at least `k` correct guesses.

## Complexity

- **Time:** $O(n + q)$ - each tree edge and each guess is touched a constant number of times.
- **Space:** $O(n + q)$ for the adjacency list, the guess map and the recursion.

## Edge cases

- `k = 0`: every node qualifies, answer `n`.
- `k` larger than the number of guesses: answer 0.
- A guess that becomes correct only after re-rooting: handled by adding `gs[(j, i)]`.
- `n = 2`: re-rooting flips the only edge.
- Guesses in both directions of one edge: the map counts each direction separately.
