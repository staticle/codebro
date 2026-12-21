We need the longest contiguous sequence appearing in every one of `m` paths, with total length at most `10^5`. The naive traps: enumerating all subpaths of all paths is quadratic per path, and pairwise comparison does not generalize - a segment shared by paths 0 and 1 need not be shared with path 2, so commonality must hold across all paths simultaneously. Length is the right thing to search on because feasibility is monotone: a common subpath of length `k` contains a common subpath of every shorter length.

## Approach

Binary search the answer `k` in `[0, min path length]`. For a fixed `k`, hash every window of length `k` in every path with a rolling (Rabin-Karp) hash, and check whether some hash value occurs in all `m` paths. Deduplicate windows within a path so repeated windows are not counted twice.

```text
precompute powers p and prefix hashes h for each path
check(k):
    cnt = empty map
    for each path with hash array h:
        seen = empty set
        for i in 1..len(h)-k:
            x = h[i+k-1] - h[i-1] * p[k]
            if x not in seen:
                seen.add(x)
                cnt[x] += 1
    return some cnt[x] == m

l = 0, r = min path length
while l < r:
    mid = (l + r + 1) / 2
    if check(mid): l = mid
    else: r = mid - 1
return l
```

The rolling hash satisfies `h[i] = h[i-1] * B + path[i-1]`, so a window hash is `h[i+k-1] - h[i-1] * B^k`. Equal subpaths produce equal hashes; `seen` ensures each distinct window counts once per path, so `cnt[x] == m` means window `x` appears in every path - a common subpath of length `k`. The predicate is monotone in `k`, so the upper-mid binary search converges to the largest feasible length; `k = 0` is always feasible, which is the answer when the paths share no city.

## Complexity

- **Time:** `O(total length * log(min path length))` - each check hashes all windows once.
- **Space:** `O(total length + max path length)` for hashes, powers and the maps.

## Edge cases

- No shared city: returns 0 (`l` starts at the always-feasible 0).
- One path of length 1: `r = 1`; single-city windows decide it.
- Identical paths: the answer is the shortest path length.
- Reversed paths: only exact sequences count, so order matters (the third example returns 1).
- Repeated windows inside a path: `seen` prevents over-counting that path.
- Hash collisions are possible in principle with a single hash; a second independent hash (or exact verification) makes them negligible. The C++/Rust/Go references use 64-bit wraparound arithmetic, while the Python one uses a large modulus.
