We must turn an array of arbitrarily nested objects and arrays into a matrix: the first row is the sorted union of all leaf paths, and each following row holds one element's values, with `""` where a path is absent. The constraints that matter are that paths are joined with `"."`, that arrays count as objects keyed by their indices, and that columns are sorted lexicographically. The naive traps are string-matching with regular expressions instead of walking the structure, recursing into `null` (whose `typeof` is `"object"`, so `Object.entries(null)` throws), forgetting that `false`, `0` and `""` are legitimate values, and treating a missing cell the same as a `null` one.

## Approach

First flatten each element into a list of single-key objects, path to leaf. `dfs(key, obj)` returns `{ [key]: obj }` when `obj` is a number, string, boolean or `null` - the four JSON leaf types, with `null` checked explicitly before any recursion. Otherwise it iterates `Object.entries(obj)` (for arrays these are `["0", v], ["1", v], ...`), extends the path with `key ? key + "." + k : k`, and concatenates the recursive results.

Then collect every key from the flattened rows, deduplicate with a `Set`, and sort. The matrix's first row is that sorted key list; for each row, look up each key among its entries and push the value, or `""` when the entry is missing.

```text
function flatten(key, obj):
    if obj is number/string/boolean or obj is null:
        return [ { [key]: obj } ]
    res = []
    for (k, v) in entries(obj):
        newKey = key is empty ? k : key + "." + k
        res += flatten(newKey, v)
    return res

rows = arr.map(obj => flatten("", obj))
keys = sorted(unique(all keys of all entries in rows))
ans = [keys]
for row in rows:
    newRow = []
    for key in keys:
        entry = row.find(e => e has own property key)
        newRow.push(entry exists ? entry[key] : "")
    ans.push(newRow)
return ans
```

Flattening is correct by induction on nesting depth: a leaf is exactly one path-value pair, and a composite is the disjoint union of its children's pairs with the child key appended. Since JSON has no cycles, the recursion terminates. The union of all keys is therefore exactly the set of columns, and each row's lookup either finds the unique entry for that path or reports absence - `""`. The `v === undefined ? '' : v` check is what keeps `null`, `0`, `false` and `""` intact: only a genuinely missing entry converts to the empty string.

## Complexity

- **Time:** $O(T + N \cdot K \cdot L)$ where $T$ is the total size of the input, $N$ the number of elements, $K$ the number of columns, and $L$ the entries per flattened row - the reference's linear `find` per cell is the $N \cdot K \cdot L$ part.
- **Space:** $O(N \cdot K + T)$ for the matrix and the flattened rows.

## Edge cases

- `{}` contributes no entries, so its row is `[]`; an array of only empty objects yields `[[], [], ...]`.
- `null` must be handled before recursion, or `Object.entries` throws on it.
- Arrays: `[{"a": null}]` produces the path `"0.a"`, not `"a"`.
- Falsy leaves (`0`, `false`, `""`, `null`) survive; only absent entries become `""`.
- A key that literally contains a dot is indistinguishable from nesting and merges into the same column.
- Nested empty objects contribute no column.
- Column order is lexicographic on the full path string.
