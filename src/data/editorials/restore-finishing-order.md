`order` is a permutation of `1..n` giving the race's finishing order, and `friends` lists up to eight participant IDs in strictly increasing order by ID. We must return the friends in the order they finished. The trap is that the input is already sorted - by ID, not by finishing position - so `order = [3, 1, 2, 5, 4]` with `friends = [1, 3, 4]` must produce `[3, 1, 4]`; echoing the input, or sorting IDs numerically, is exactly the wrong answer. With $n \le 100$ the whole race is tiny, so the task is purely about using the right coordinate.

## Approach

Map each ID to its finishing position: walk `order` once, storing `d[x] = i`. Then sort `friends` by `d`. Because `order` is a permutation, every friend ID is guaranteed to appear, and positions are distinct, so the sort key is total and unambiguous. An equivalent formulation is to scan `order` left to right and keep the entries whose ID is in a friend set, which produces the same output in `O(n)`; the reference expresses it as map plus sort.

```text
d = empty map
for i, x in enumerate(order):
    d[x] = i
return friends sorted by d[x]
```

Correctness: the map is well-defined since `order` contains every integer from `1` to `n` exactly once, so each friend resolves to a unique position. Sorting by position reorders the friends into precisely their relative finishing order: for friends `a` and `b`, `d[a] < d[b]` if and only if `a` finished before `b`, which is exactly the output relation requested. The input order of `friends` - ascending by ID - is irrelevant, because the sort replaces it entirely.

## Complexity

- **Time:** `O(n + f log f)` where `f = friends.length <= 8`; the map build dominates.
- **Space:** `O(n)` for the position map.

## Edge cases

- A single friend: returned as-is regardless of where they finished.
- A friend who finished first or last: position `0` or `n - 1` pins them to an end of the output.
- Friends ascending by ID but reversed in finish order: the sort fixes it (`order = [1, 4, 5, 3, 2]`, `friends = [2, 5]` gives `[5, 2]`).
- IDs range over `1..n`, so an array-indexed position map works without hashing.
- Neither array contains duplicates: `order` is a permutation and `friends` is strictly increasing.
