Two arrays of string pieces represent the strings obtained by concatenating their elements in order, and we must decide whether those two represented strings are equal. Each array has up to $10^3$ pieces and the total length of each represented string is at most $10^3$. The naive trap is comparing the arrays element by element: `["ab", "c"]` and `["a", "bc"]` both represent `abc`, yet their elements differ, so piecewise comparison is simply wrong. Another trap is appending in a loop (`s += part`), which copies the accumulated string every time and turns a linear job into a quadratic one.

## Approach

1. Join all pieces of `word1` into a single string.
2. Join all pieces of `word2` into a single string.
3. Return whether the two joined strings are equal.

```text
arrayStringsAreEqual(word1, word2):
    return join(word1) == join(word2)
```

The representation of an array is defined as its elements concatenated in order, and `join` produces exactly that string, so this is a direct implementation of the definition. Equality of the two represented strings is then decided by the language's string comparison, which returns true exactly when both have the same characters in the same positions. There is no subtlety about boundaries between pieces: concatenation erases them, which is precisely why elementwise comparison fails and joined comparison succeeds.

## Complexity

- **Time:** $O(L_1 + L_2)$ for building both strings plus $O(\min(L_1, L_2))$ for the comparison, where $L_i$ is the total number of characters in `wordi` - linear in the input size, since a standard join allocates each string once.
- **Space:** $O(L_1 + L_2)$ for the two joined strings. A two-pointer walk over the arrays would use $O(1)$ extra space, but the reference joins, and the totals are at most $10^3$.

## Edge cases

- Different piece counts, same represented string: `["ab", "c"]` versus `["a", "bc"]` - true.
- Same pieces in a different order: `["a", "cb"]` versus `["ab", "c"]` - false.
- One side is a single piece: still handled by the join.
- One represented string is a prefix of the other: comparison is false.
- Repeated letters split across pieces: covered because the join removes the boundaries.
- Empty pieces: the constraints exclude them, but joining would handle them anyway.
