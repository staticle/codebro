There are `n` gardens and bidirectional paths between them, each garden touching at most three paths. Plant one of four flower types so that connected gardens differ, and return any valid assignment. The degree bound is the whole story: a generic graph-coloring search would be exponential, but here a single greedy pass is guaranteed to succeed.

## The key observation

When a garden is colored, at most three neighbors already have colors, since its degree is at most 3. With four colors available, one is always free. So any fixed processing order works - no backtracking can ever be needed - and a neighbor colored later will simply avoid this garden's color when its turn comes.

## Approach

- Build adjacency lists, converting the 1-based garden labels to 0-based.
- Start with `ans = [0] * n`.
- For each garden `x` in order, collect the colors of its neighbors into a set, then pick the smallest `c` in `1..4` not in that set.
- Return `ans`.

```text
g = empty adjacency lists
for x, y in paths:
    g[x - 1].push(y - 1)
    g[y - 1].push(x - 1)
ans = [0] * n
for x in 0 .. n-1:
    used = { ans[y] for y in g[x] }
    for c in 1 .. 4:
        if c not in used:
            ans[x] = c
            break
return ans
```

The invariant is that after processing gardens `0..x-1`, every path whose endpoints are both processed connects differently colored gardens. When `x` is processed, each already-colored neighbor contributes its color to `used`, and `x` picks a color outside that set, so all those edges are proper. Unprocessed neighbors get colored later and will avoid `x`'s color then, so those edges are proper too. Because `|used| <= 3` by the degree bound and the palette has four colors, the inner loop always finds one; zero entries from unprocessed neighbors are not in `1..4` and cannot block a real choice. By induction the final array colors every edge properly.

## Complexity

- **Time:** `O(n + m)` where `m = paths.length` - building the lists touches each path twice and each garden scans its at most three neighbors.
- **Space:** `O(n + m)` for the adjacency lists and the answer.

## Edge cases

- No paths: every garden gets color 1.
- `n = 1`: returns `[1]`.
- A triangle of gardens: colors 1, 2, 3.
- Four gardens all mutually connected (degree 3 each): the last one takes color 4, which is exactly why four colors are given.
- An isolated garden next to a fully colored component: still has a free color.
- Repeated paths: duplicates only repeat entries in a neighbor's set, which is harmless.
- Large `n`: the loop is iterative, so no recursion limit is involved.
