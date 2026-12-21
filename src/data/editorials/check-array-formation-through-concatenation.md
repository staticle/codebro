You are given an array `arr` of distinct integers and a list of pieces, each a short array of distinct integers, and must decide whether `arr` is exactly a concatenation of all the pieces in some order, without reordering inside any piece. The naive trap is comparing multisets: `[49,18,16]` and `[[16,18,49]]` contain the same numbers, but the piece's internal order cannot change.

## The key observation

Since every integer is distinct, the piece covering position $i$ of `arr` is uniquely determined: it must be the piece whose first element is `arr[i]`. So the order of pieces in the list is irrelevant, and a greedy left-to-right scan is not just safe - it is forced.

## Approach

1. Keep an index `i` into `arr`.
2. Find a piece whose first element equals `arr[i]` (the reference scans the pieces linearly; a hash map from first element to piece would make this constant time).
3. If none exists, return `false`.
4. Otherwise consume the piece element by element, checking each against `arr[i]` and advancing `i`; if any element disagrees, return `false`.
5. If the scan reaches the end of `arr`, return `true`.

```text
i = 0
while i < len(arr):
    p = the piece whose first element is arr[i]   (unique)
    if no such piece: return false
    for x in p:
        if x != arr[i]: return false
        i += 1
return true
```

The scan consumes pieces whole and in order: `arr` is partitioned into consecutive blocks, each equal to one piece. Because values are distinct, no piece can be matched at two places and no two pieces can start with the same value, so there is no choice to backtrack over - if the greedy match fails, no other matching exists. The constraint that the pieces' total length equals `len(arr)` means reaching the end of `arr` also consumes every piece exactly once, so `true` is returned exactly when `arr` is a valid concatenation.

## Complexity

- **Time:** $O(n \cdot p)$ in the reference, where $n$ is `arr`'s length and $p$ the number of pieces, because locating each piece is a linear scan; with a map from first element to piece it becomes $O(n)$.
- **Space:** $O(1)$ beyond the input in the reference; $O(p)$ for the map variant.

## Edge cases

- Pieces in a different order than they appear in `arr`: still `true`, e.g. `[15,88]` with `[[88],[15]]`.
- A piece with the right elements in the wrong order: `false`.
- Single-element pieces: every element of `arr` must start its own piece.
- One piece containing everything: `arr` must equal it exactly.
- An element of `arr` appears later inside a piece but starts no piece: `false`.
- Empty-looking boundary cases cannot occur: `arr` has at least one element and every piece is non-empty.
