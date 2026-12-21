Obstacles are inserted on the number line, and a type-2 query asks whether a block of size `sz` fits entirely inside `[0, x]` without intersecting an obstacle (touching is allowed). With up to $1.5 \cdot 10^5$ queries, checking every gap for every type-2 query is quadratic. The trick is to read the queries offline in reverse: insertions become deletions, gaps only merge, and a max-prefix Fenwick tree answers "is there a gap of at least `sz` before `x`" in logarithmic time.

## The key observation

A block of size `sz` fits in `[0, x]` iff some obstacle-free gap inside `[0, x]` has length at least `sz`. Let `p` be the largest obstacle $\le x$: the whole gaps ending at an obstacle $\le p$ lie inside `[0, p]`, and the rest is the partial gap from `p` to `x`. So the condition is "longest whole gap with right endpoint $\le p$ is $\ge sz$" or "$x - p \ge sz$".

Processed in reverse, inserting an obstacle becomes removing one: its two neighbouring gaps merge into a single longer gap. A Fenwick tree storing, at each obstacle, the length of the gap ending there - with point `max` updates and prefix-max queries - works: merges only increase values, so nothing is ever deleted from the tree.

## Approach

- Let `m` be the largest `x` in any query; use `0` and `m + 1` as sentinels.
- Put every obstacle that will ever be inserted into a sorted structure.
- Initialize the Fenwick tree: for consecutive obstacles `pre < o`, update `o` with `o - pre`.
- Walk the queries from last to first:
  - type 1 `[1, x]`: find `x`, let `pre` and `nxt` be its neighbours, update `nxt` with `nxt - pre`, then remove `x`;
  - type 2 `[2, x, sz]`: `p = largest obstacle <= x`; record `query(p) >= sz or x - p >= sz`.

```text
m = max x over all queries
obstacles = sorted({0, m + 1} + {x : [1, x] in queries})
BIT = max-prefix Fenwick tree over 1..m+1
pre = 0
for o in obstacles:
    if o > 0: BIT.update(o, o - pre)
    pre = o

ans = []
for q in reverse(queries):
    x = q[1]
    if q[0] == 1:
        i = index of x in obstacles
        BIT.update(obstacles[i + 1], obstacles[i + 1] - obstacles[i - 1])
        remove obstacles[i]
    else:
        p = largest obstacle <= x
        ans.append(BIT.query(p) >= q[2] or x - p >= q[2])
return reverse(ans)
```

Before handling query `i` in reverse, the obstacle set is exactly the one present when query `i` ran, so type-2 queries are answered against their real state. `BIT.query(p)` is the longest gap whose right endpoint is at most `p`, i.e. the best whole gap within `[0, p]`, and `x - p` covers the tail. Undoing a type-1 query merges `[pre, x]` and `[x, nxt]` into `[pre, nxt]`; only `nxt`'s stored value changes, and it grows, so prefix maxima stay correct without removals. Reversing the collected answers restores the original order.

## Complexity

- **Time:** `O(q log q)` - sorting plus a logarithmic Fenwick operation per query.
- **Space:** `O(q + m)` for the obstacle set, the tree and the answers.

## Edge cases

- `sz` larger than `x`: neither the tail nor any gap can fit.
- An obstacle exactly at `x`: `p = x`, the tail is `0`, only whole gaps count.
- Touching an obstacle is allowed, so comparisons use `>=`, not `>`.
- A type-2 query before any obstacle exists: `p = 0`, the answer is `x >= sz`.
