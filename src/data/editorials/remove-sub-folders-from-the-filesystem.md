We have a list of absolute folder paths and must delete every path that lies inside another listed path. "Inside" needs a path-segment boundary: `/a/b` is a sub-folder of `/a`, but `/a/bc` is not a sub-folder of `/a/b`. Comparing every pair costs `O(N^2 L)` - about `1.6 * 10^9` character checks for `N = 4 * 10^4` - which is the naive trap. Sorting makes ancestor checks local.

## Approach

- Sort the folders lexicographically.
- Start the answer with the first folder.
- For each later folder `f`, let `p` be the last kept folder. Keep `f` unless `p` is a prefix of `f` and the next character in `f` is `/` (and `f` is longer than `p`).
- The `/` test is what separates a real sub-folder from a mere string prefix: `/a/bc` starts with `/a/b`, but the next character is `c`, so it is a sibling and must stay.

```text
sort folder
ans = [folder[0]]
for f in folder[1:]:
    p = ans[-1]
    if len(p) >= len(f) or p != f[:len(p)] or f[len(p)] != '/':
        ans.append(f)
return ans
```

Why checking only the last kept folder is enough: first note that if `q` is a prefix of `f`, any string `t` with `q < t < f` must begin with `q + '/'` - otherwise `t` and `f` first differ where `t` has a letter greater than `/`, placing `t` after `f`. Maintain the invariant that the kept folders are pairwise non-nested. When `f` arrives, suppose it is under some earlier kept `q` but not under the last kept `p`. Since `q < p < f`, the note says `p` begins with `q + '/'`, i.e. `p` is under `q` - contradicting the invariant. So `f` is skipped exactly when it is a sub-folder of something. The invariant is preserved when `f` is added: it is not under `p`, hence under no kept folder, and no kept folder can be under `f` because anything under `f` sorts after `f`.

## Complexity

- **Time:** `O(N L log N)` worst case - sorting performs `O(N log N)` comparisons of strings up to length `L = 100`, then one linear pass.
- **Space:** `O(N)` for the output (the sort is in place).

## Edge cases

- `/a` and `/a/b/c`: only `/a` survives.
- `/a/b/c` and `/a/b/ca`: both survive, since the next character after the prefix is `a`, not `/`.
- A single folder: returned unchanged.
- A deep chain: only the top folder survives.
- Siblings under one parent: the parent survives and both siblings are removed.
- `/a/b` and `/ab`: unrelated, both survive.
