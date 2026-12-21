Return a memoized version of `fn` that never recomputes for inputs it has already seen: repeated calls with the same arguments return the cached result, and the judge counts how often the underlying function actually ran. The trap is caching only the latest call, or keying by something that merges distinct argument lists - `sum(3, 2)` and `sum(2, 3)` must stay separate entries.

## Approach

The reference keeps a plain object as the cache:

- `cache = {}`.
- The returned function receives `...args`.
- If `args in cache`, return `cache[args]` without calling `fn`.
- Otherwise compute `result = fn(...args)`, store `cache[args] = result`, and return it.

```text
memoize(fn):
    cache = {}
    return function(...args):
        if args in cache:
            return cache[args]
        result = fn(...args)
        cache[args] = result
        return result
```

The key is not the array itself - property access coerces it to a string, effectively `args.join(",")`. So `[2, 3]` becomes `"2,3"` and `[3, 2]` becomes `"3,2"`: identical calls collide as intended, while reordered arguments do not. For the single-argument `fib` and `factorial`, the key is just the number as a string. Using `in` rather than a truthiness test matters: a cached `0`, `false` or `undefined` is still a hit.

Invariant: for every argument list already called, `cache` holds exactly `fn`'s result, and it holds nothing else. If the key is present, returning it equals recomputing because `fn` is deterministic; if absent, `fn` runs once and the result is recorded. Hence each distinct argument list invokes `fn` exactly once, which is precisely what the call-count checks expect.

## Complexity

- **Time:** `O(1)` expected per lookup or store, plus the cost of `fn` on a cache miss.
- **Space:** `O(k)` where `k` is the number of distinct argument lists seen.

## Edge cases

- Falsy results (`0`, `false`, `undefined`): still cached correctly thanks to the `in` check.
- Different order, different entry: `(3, 2)` and `(2, 3)` are distinct keys, as the statement requires.
- Same arguments supplied in a new array: the coerced key matches, so it is a hit.
- No calls at all: the reported call count is `0` and the cache stays empty.
- String-coercion collisions (e.g. `[1, 2]` versus `["1,2"]`) are possible in general, but the inputs are integers, so distinct argument lists always produce distinct keys.
