Merge two arrays of objects that each carry a unique integer `id`, producing one array with one entry per distinct id, sorted ascending by id. When both arrays contain the same id, the properties are merged and `arr2` wins on conflicts; when only one array has it, the object is copied through unchanged. The serialized inputs can approach `10^6` characters, so a nested scan - for every object in `arr1`, search all of `arr2` - is quadratic and too slow. The id is the natural hash key, and the output order is by id, not by input order.

## Approach

Build a map from id to the merged object:

- Insert every object of `arr1` under its id.
- For every object of `arr2`, look up its id. If present, merge the second object's fields into the stored one (shallow `Object.assign`/`dict.update` semantics, so `arr2` overrides shared keys and nested values are replaced wholesale, not deep-merged). If absent, insert it.
- Collect the map's values and sort them by id ascending.

The reference implementation keys a Python dict by `str(item["id"])` and sorts with a comparator equivalent to `(a, b) => a.id - b.id`. Deduplicating by id first is what makes the sort cheap in practice: at most `m + n` entries survive, and each id appears once.

```text
byId = empty map
for item in arr1: byId[item.id] = item
for item in arr2:
    if item.id in byId:
        merge byId[item.id] with item, item's fields winning
    else:
        byId[item.id] = item
result = values(byId)
sort result ascending by id
return result
```

Invariant: after the first loop, `byId` maps each id of `arr1` to its object. After the second loop, it maps each id appearing in either array to exactly one object: the fields of `arr1`'s object with `arr2`'s fields layered on top, or the lone object if the id was unique. Sorting the values by id gives exactly the required `joinedArray`: unique ids, ascending order, `arr2` precedence.

## Complexity

- **Time:** `O((m + n) + u log u)`, where `u` is the number of distinct ids - hashing dominates, then the sort.
- **Space:** `O(u)` for the map and the result.

## Edge cases

- An id only in `arr1` or only in `arr2`: included unmodified.
- Shared id with overlapping keys: `arr2`'s value wins, including when it is falsy (`0`, `false`, `null`).
- Nested object values: replaced as a whole (`{b: {b: 94}}` becomes `{b: {c: 84}}`), not merged key by key.
- Array values: replaced, not concatenated.
- Ids out of order in both inputs: the final sort fixes the output order.
- Duplicate ids inside one array: the constraints forbid them; a map would keep the last occurrence anyway.
