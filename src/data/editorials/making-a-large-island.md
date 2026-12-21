In an $n \times n$ binary grid we may turn at most one 0 into a 1 and want the largest 4-connected island afterwards. With $n \le 500$, the naive trap is to try every 0: flip it, flood fill, take the maximum. That is $O(n^4)$ in the worst case - up to $n^2$ zeros, each triggering an $n^2$ scan - far too slow. The work must be shared: the islands are the same for every candidate flip except at the flipped cell itself.

## The key observation

Flipping a 0 connects precisely the distinct islands that touch it (up to four neighbors, fewer on borders), plus the new cell. So label every island once with an id and record its size; then each 0 is evaluated in constant time by summing the sizes of the distinct ids around it and adding 1. The "no flip" option must also be considered, since the best island may already exist.

## Approach

First pass: for each 1 cell not yet labeled, start a DFS with a fresh id, label every reachable 1 cell with that id, and count the component's size in `cnt[id]`. Initialize the answer with the largest component size (0 if there are no 1s). Second pass: for each 0, collect the ids of in-bounds 4-neighbors into a set (deduplicating islands that touch the cell on several sides), and update the answer with 1 plus the sum of their sizes. Return the answer.

```text
n = len(grid)
id = [[0] * n for _ in range(n)]
cnt = {}
root = 0
for each cell with grid = 1 and id = 0:
    root += 1
    dfs(cell):
        id[cell] = root; cnt[root] += 1
        recurse on 4-neighbors with grid = 1 and id = 0
ans = max(cnt.values(), default 0)
for each cell with grid = 0:
    s = set of id[neighbor] for in-bounds 4-neighbors
    ans = max(ans, 1 + sum(cnt[x] for x in s))
return ans
```

The labeling pass computes exactly the connected components of 1s, so `cnt` holds each island's true size and ids are distinct per island. For a flipped 0, the resulting island is the union of that cell with every island adjacent to it - adjacency is the only way to connect through one cell - and the set prevents counting an island twice when it wraps around the cell. Islands not adjacent are unaffected. Taking the maximum over all zeros together with the untouched maximum covers both "flip one" and "flip none", and "at most one" allows flipping none.

## Complexity

- **Time:** $O(n^2)$ - each cell is visited a constant number of times by the DFS and by the second pass.
- **Space:** $O(n^2)$ for the id grid and the DFS stack.

## Edge cases

- All ones: no zero exists, answer $n^2$ from the component sizes.
- All zeros: every flip creates an island of size 1, answer 1.
- `[[1]]` and `[[0]]`: both give 1 (no flip versus one flip).
- A zero touching the same island on two sides: counted once thanks to the set.
- A zero at a corner or edge: fewer neighbors, handled by bounds checks.
- One large island plus an isolated zero: the zero adds exactly 1 unless it touches the island.
