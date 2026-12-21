`WordDistance` is initialized once with the dictionary and then answers many shortest-distance queries - up to 5000 of them - for two different words. The dictionary can hold `3 * 10^4` words, so rescanning it per query is `O(n q)` and wastes the fact that the dictionary never changes. The work belongs in construction: index the positions once, then answer each query from the index.

## Approach

During construction, walk the array and append each index to a map from word to its list of positions. The lists come out sorted because the walk is left to right. For a query, take the two lists `A` and `B` (disjoint, since `word1 != word2`) and merge them with two pointers:

```text
build:
    index = empty map
    for k, w in enumerate(wordsDict):
        index[w].append(k)

shortest(word1, word2):
    a = index[word1]
    b = index[word2]
    i = 0
    j = 0
    ans = infinity
    while i < length(a) and j < length(b):
        ans = min(ans, abs(a[i] - b[j]))
        if a[i] <= b[j]:
            i += 1
        else:
            j += 1
    return ans if a pair was examined else 0
```

The query entry point receives only the two words because the dictionary is already bound to the constructed object; the position lists live there and are simply read.

The merge is correct because discarding is safe. Suppose `a[i] < b[j]`. For every later `b[j']` with `j' >= j` we have `b[j'] >= b[j] > a[i]`, so `abs(a[i] - b[j'])` is at least `b[j] - a[i]`, which was just measured. No future pair can use `a[i]` to beat the current best, so advancing `i` loses nothing. The symmetric argument advances `j` when `b[j] < a[i]`. When the values are equal the distance is `0`, the global minimum, and advancing either pointer is harmless. Repeating this visits one member of every "competing" pair, so the minimum recorded equals the true minimum.

## Complexity

- **Time:** `O(n)` to build the index, then `O(|A| + |B|)` per query - the two lists are merged once, and each list is at most `n` long.
- **Space:** `O(n)` - every index appears in exactly one map list.

## Edge cases

- Words adjacent in the array: their lists interleave and the merge returns `1`.
- A word occurring once: the merge compares that single position against the relevant neighbors in the other list.
- Both words repeated: many entries, but the merge still scans each list once.
- The first and last positions: the merge handles list ends without special cases.
- No pair examined (empty lists in the bare query entry point): the reference returns `0`; with a constructed index both words are guaranteed present, so this cannot happen.
