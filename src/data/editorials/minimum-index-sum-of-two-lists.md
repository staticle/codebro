Given two lists of unique strings, return every common string whose index sum `i + j` is minimal. The traps are subtle: the indices are the real positions in each list, ties must all be returned (the third example has two answers), and the result may be in any order. Comparing every pair is `O(nm)` - up to a million comparisons here - and wasteful when a hash map answers "where is this string in the other list" in constant time.

## Approach

Index one list, then scan the other.

- Build a map from string to index for `list2`.
- Scan `list1` with index `i`. If the string is in the map at index `j`, compute `sum = i + j`.
- If `sum` is smaller than the best seen, replace the answer with `[s]`; if it is equal, append `s`.
- Return the accumulated answer.

```text
index = { s: j for j, s in enumerate(list2) }
best = infinity
ans = []
for i, s in enumerate(list1):
    if s in index:
        j = index[s]
        if i + j < best:
            best = i + j
            ans = [s]
        else if i + j == best:
            ans.append(s)
return ans
```

Strings are unique within each list, so each common string is visited exactly once with its true pair of indices; the map lookup cannot be ambiguous. After the scan, `best` is the minimum index sum over all common strings, and `ans` contains exactly those strings attaining it: a string enters when it sets a new minimum and is dropped only if a strictly smaller sum appears later, while ties are appended. The problem guarantees at least one common string, so `ans` is never empty.

## Complexity

- **Time:** `O(|list1| + |list2|)` expected - one pass to build the map, one to scan, with constant-time lookups.
- **Space:** `O(|list2|)` for the index map, plus the output.

## Edge cases

- A single common string: it is returned immediately as the only candidate.
- Ties: `["happy","sad","good"]` against `["sad","happy","good"]` returns both `"sad"` and `"happy"`, since both have sum `1`.
- A common string at `(0, 0)`: sum `0`, the smallest possible.
- Lists of very different lengths: only the shorter list limits the number of matches.
- Strings containing spaces are ordinary map keys.
- Order of the returned strings follows `list1`'s order, which is allowed.
