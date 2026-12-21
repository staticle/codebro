For each query `t`, count pairs `a < b` whose incident edge union exceeds `t`. With `n` up to `2 * 10^4` and 20 queries, testing every pair per query is billions of comparisons - the naive trap. The saving structure is that `incident(a, b)` is almost the sum of the two degrees: the only correction comes from edges touching both nodes, and there is one map entry per distinct connected pair.

## The key observation

`incident(a, b) = deg[a] + deg[b] - shared(a, b)`, where `shared(a, b)` counts edges directly between `a` and `b`: each is counted in both degrees but once in the union. So count pairs by degree sum with a sorted degree array and binary search, then correct only the distinct connected pairs - a pair was overcounted exactly when its degree sum beats the query but the corrected value does not.

## Approach

- Build `cnt`, the degree of every node, and a map `g` keyed by `min(a, b) * n + max(a, b)` holding the multiplicity of each connected pair.
- Sort a copy of `cnt` into `s`.
- For each query `t` and index `j`, binary-search the first position after `j` whose value exceeds `t - s[j]`; every element from there on pairs with `j` to beat `t`. Add `n - k` for that position `k`.
- Then walk every entry `(key, v)` of `g`: decode `a = key / n`, `b = key % n`, and if `cnt[a] + cnt[b] > t` but `cnt[a] + cnt[b] - v <= t`, decrement the answer for that query.

```text
cnt = [0] * n; g = {}
for (u, v) in edges:
    a, b = u-1, v-1
    cnt[a] += 1; cnt[b] += 1
    g[min(a,b) * n + max(a,b)] += 1

s = sorted(cnt)
for each query t:
    ans = 0
    for j in 0 .. n-1:
        k = bisect_right(s, t - s[j], j + 1)
        ans += n - k
    for (key, v) in g:
        a, b = key / n, key % n
        if cnt[a] + cnt[b] > t and cnt[a] + cnt[b] - v <= t:
            ans -= 1
    output ans
```

Every pair is counted by the degree pass exactly when `cnt[a] + cnt[b] > t`, since for each `j` it counts every later index above `t - s[j]`. The true incident count is the degree sum minus the multiplicity `v` for connected pairs, so it never exceeds what the pass assumed. The correction visits each distinct connected pair once per query and decrements precisely when the pair was counted but its true value does not exceed `t`; uncounted pairs stay uncounted and truly qualifying connected pairs are left alone. The encoding `min * n + max` is unique because both endpoints are below `n`, so `key / n` and `key % n` recover them exactly, and multiple edges are handled by the multiplicity rather than duplicate keys.

## Complexity

- **Time:** `O(n log n + Q * (n log n + E'))`, where `E'` is the number of distinct connected pairs - sorting once, then binary searches and a correction pass per query.
- **Space:** `O(n + E')` for the degrees, the sorted copy and the multiplicity map.

## Edge cases

- Multiple edges between the same pair: they inflate both degrees, and the multiplicity correction subtracts all of them at once.
- A query of `0` with isolated nodes of degree `0`: their degree sum does not beat the query, so they are excluded.
- `a < b` is enforced by starting each binary search at `j + 1`.
