We start with `limit + 1` uncolored balls and receive `n` queries `[x, y]` that paint ball `x` with color `y`; after each query we must report how many distinct colors are currently present. Here `limit` and the colors can be as large as $10^9$, so the trap is allocating an array per ball or per color, or rescanning every ball after each query - both blow up in memory or time. Only balls that are actually painted and colors that are actually used matter, so two hash maps and a running count solve it in a single pass.

## The key observation

The answer after a query is the number of colors worn by at least one ball. If `cnt[color]` counts how many balls wear that color, the answer is simply the number of entries in `cnt` - provided entries that drop to zero are removed. Recoloring ball `x` from its old color to `y` is one decrement plus one increment, a constant amount of work per query regardless of `limit`.

## Approach

- `g` maps a ball label to its current color; `cnt` counts balls per color.
- For each `[x, y]`: increment `cnt[y]`; if ball `x` already had a color, decrement that color and erase the entry when it reaches zero; set `g[x] = y`; append `len(cnt)`.

```text
g = {}             # ball -> color
cnt = Counter()    # color -> balls wearing it
ans = []
for (x, y) in queries:
    cnt[y] += 1
    if x in g:
        cnt[g[x]] -= 1
        if cnt[g[x]] == 0:
            cnt.remove(g[x])
    g[x] = y
    ans.append(len(cnt))
return ans
```

After each iteration `g` maps every painted ball to its current color and `cnt[c]` equals the number of painted balls with color `c`, with zero entries erased. The number of distinct colors in use is therefore exactly `len(cnt)`. Initially both maps are empty, which matches "no painted balls". A query either paints a new ball (increment only) or recolors one (decrement old, increment new), and erasing zeros keeps the map's size equal to the count of colors still present. Applying the queries in order makes `ans[i]` the count right after the `i`-th query.

## Complexity

- **Time:** `O(n)` expected - a constant number of hash-map operations per query.
- **Space:** `O(n)` - at most one entry per query in each map.

## Edge cases

- The same ball recolored many times: each old color is decremented exactly once.
- Painting a ball with its current color: the increment and decrement cancel.
- A color shared by several balls: it leaves `cnt` only when the last ball leaves it.
- Huge `limit` or color values are irrelevant; nothing is indexed by them.
- The first query always yields `1`.
