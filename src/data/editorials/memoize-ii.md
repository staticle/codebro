Given any function `fn`, return a memoized version: repeated calls with identical inputs return the cached result instead of running `fn` again. Inputs count as identical only if they are `===` - identity, not structural equality - and arguments can be anything: numbers, strings, booleans or object references. With up to `10^5` calls, the cache key must be cheap and exact. The naive trap is `JSON.stringify(args)`: two distinct but structurally equal objects would collide (they must not), key order and cycles break it, and every call pays for serializing the entire argument list.

## The key observation

Only identity has to be distinguished, so a single `Map` can assign each distinct value - primitive or object - a unique small integer. `Map` compares keys with SameValueZero, which is `===` except that it treats `NaN` as equal to itself; the constraints exclude `NaN`. Two argument tuples are identical exactly when their sequences of assigned indices are identical, and the joined index string is unambiguous because the indices contain no commas.

## Approach

```text
memoize(fn):
    idxMap = Map()      # value -> unique index, keyed by identity
    cache = Map()       # index string -> result
    getIdx(v):
        if not idxMap.has(v):
            idxMap.set(v, idxMap.size)
        return idxMap.get(v)
    return function(...params):
        key = params.map(getIdx).join(',')
        if not cache.has(key):
            cache.set(key, fn(...params))
        return cache.get(key)
```

`idxMap` is shared across all argument positions, so the same object gets the same index wherever it appears, and a value seen for the first time gets the next unused index. `cache` maps the tuple key to the computed result.

Invariant: `idxMap` is injective - `getIdx(a) == getIdx(b)` if and only if `a === b` (or both are the same `NaN`, which is excluded). Hence two calls build equal keys exactly when every pair of corresponding arguments is identical, which is the spec's criterion for a cache hit. On a miss the key is absent, `fn` runs once and its result is stored; on a hit the stored value is returned without calling `fn`. The cache must be checked with `has`, not truthiness: `undefined`, `0`, `false` and `null` are legitimate results, and a truthiness check would recompute them on every call.

## Complexity

- **Time:** `O(k)` per call for `k` arguments to look up indices and build the key, plus `O(1)` expected per map operation; `fn` runs at most once per distinct tuple.
- **Space:** `O(u + c)` where `u` is the number of distinct argument values ever seen and `c` the number of distinct tuples cached.

## Edge cases

- Zero arguments: the key is the empty string, so all zero-argument calls share one entry.
- Structurally equal but distinct objects: different indices, so separate calls - as the spec demands.
- The same object passed twice: one index, appearing twice in the key.
- Cached falsy results: must be returned from the cache, never recomputed.
- Mixed types: `1` and `"1"` get separate indices; `Map` already distinguishes them by type.
- Large inputs: indices stay small integers, so keys stay short regardless of argument size.
