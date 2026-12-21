We may repeatedly take one of the first `k` characters and move it to the end; find the lexicographically smallest reachable string. Searching over strings with BFS is hopeless, and the case split is the whole problem: for `k = 1` only rotations are reachable, while for `k >= 2` the operation is powerful enough to reorder the string arbitrarily.

## The key observation

With `k = 1` the only legal move is "move the first character to the end", so the reachable strings are exactly the `n` rotations of `s` - the answer is the smallest rotation.

With `k >= 2` we can swap the first two characters: from `abR`, move `b` (in the first two positions) to the end to get `aRb`, then rotate left by `|R|` to get `baR`. Rotations are always available, so any adjacent pair can be brought to the front, swapped, and rotated back - adjacent transpositions generate every permutation. The smallest string over all permutations is simply the sorted characters.

## Approach

- If `k == 1`, start with `s` as the best answer, then perform `n-1` left rotations, comparing each with the best.
- Otherwise, sort the characters and return them.

```text
if k == 1:
    best = s
    repeat n-1 times:
        s = s[1:] + s[0]
        best = min(best, s)
    return best
return sort(s)
```

For `k = 1`, every move is forced, so the reachable set is precisely the rotation orbit, and taking the minimum over it is optimal; `n-1` rotations after the initial string cover all `n` rotations. For `k >= 2`, the swap-and-rotate construction shows every permutation is reachable, and the sorted string is the lexicographic minimum among all permutations of the same multiset - so it is both reachable and unbeatable.

## Complexity

- **Time:** `O(n^2)` for `k = 1` in the reference (each rotation builds and compares an `O(n)` string); `O(n log n)` for `k >= 2`.
- **Space:** `O(n)` for the working strings.

## Edge cases

- `n = 1`: no moves are possible and both branches return the same string.
- `k = 1` with duplicates: still only rotations, but several may tie.
- `k >= 2` with all characters equal: sorted equals the original.
- `k` can equal `n`; sorting still applies.
