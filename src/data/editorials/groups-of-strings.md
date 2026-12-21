Each word is a set of distinct letters, and two words are connected if one set becomes the other by adding one letter, deleting one letter, or replacing one letter (possibly with itself). The answer is the number of connected groups and the size of the largest group. Comparing every pair of the `2 * 10^4` words is `O(n^2)` set comparisons - the naive trap. Since a word is just a 26-bit set, each word has only `26` one-toggle neighbours and at most `26 * 25` replacement neighbours, so it is far cheaper to generate neighbours and look them up.

## Approach

Map each word to a 26-bit mask and keep a map `p[x] = x` with a counter `size[x]` of how many input words share that mask. Initialize the group count `n = len(words)` and the largest size `mx`. Each duplicate of a mask is merged immediately (`n -= 1`) and bumps `size` and `mx`. Then for every distinct mask `x`, generate its neighbours and union: for each bit `i`, `union(x, x ^ (1 << i))` covers both adding a missing letter and deleting a present one; if bit `i` is set, for every unset bit `j`, `union(x, x ^ (1 << i) | (1 << j))` covers replacing `i` with `j`. A union only acts when the target mask exists, merges the two components, updates `size` and `mx`, and decrements `n`.

```text
p = {}; size = Counter(); n = len(words); mx = 0
for word in words:
    x = mask(word)
    p[x] = x
    size[x] += 1
    mx = max(mx, size[x])
    if size[x] > 1: n -= 1
for x in list(p):
    for i in 0..25:
        union(x, x ^ (1 << i))
        if bit i of x is set:
            for j in 0..25 where bit j of x is clear:
                union(x, x ^ (1 << i) | (1 << j))
return [n, mx]
```

The invariant is that union-find components contain exactly the masks that are mutually reachable through single-letter operations, which is the definition of a group since connectivity is transitive. The neighbour enumeration is exhaustive: toggling one bit is add or delete, and clearing a set bit while setting a clear one is replace. Duplicate words share a mask and are connected by "replace a letter with itself", so collapsing them is sound. `n` starts as the number of words, loses one per duplicate merge and one per successful union, so it always equals the number of components; `mx` tracks the largest component size.

## Complexity

- **Time:** `O(U * 26^2 * alpha(U))` where `U <= 2 * 10^4` is the number of distinct masks - roughly 13 million neighbour checks in the worst case.
- **Space:** `O(U)` for the parent and size maps.

## Edge cases

- One word: `[1, 1]`.
- All words identical: `[1, count]`, since the duplicates merge into a single group.
- `"a"` and `"b"`: connected by replacement, forming one group.
- Words connected only transitively (`"a"`, `"ab"`, `"abc"`): union-find merges them into one group of three.
- Letters at the ends of the alphabet (`'a'`, `'z'`) are just bits `0` and `25`, with no boundary special cases.
