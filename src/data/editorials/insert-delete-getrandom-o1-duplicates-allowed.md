Design a multiset supporting `insert(val)`, `remove(val)` and `getRandom()`, each in average `O(1)`, with duplicates allowed. `insert` returns whether the value was absent, `remove` whether it was present, and `getRandom` must pick each *occurrence* uniformly - equivalently, a value with multiplicity `c` has probability proportional to `c`. The naive traps: scanning an array for removal is `O(n)`; a set of values alone loses duplicates; and picking uniformly among *distinct* values then returning one is not uniform over occurrences.

## The key observation

Keep every occurrence in a dynamic array `l`, where `getRandom` is just a uniform index. For average `O(1)` removal, store for each value the set of indices where it occurs; removal swaps the last element into the hole, so only two index sets need updating.

## Approach

- `insert(val)`: append `val` to `l`, add its index to `index[val]`, return `true` iff that set now has size 1 (it was absent before).
- `remove(val)`: if `val` has no index set, return `false`. Take any index `idx` from it, and let `last` be the final index of `l`, holding `lastVal`. Move `lastVal` into `l[idx]`, erase `idx` from `index[val]`, erase `last` from `index[lastVal]`, and if `idx != last` add `idx` to `index[lastVal]`. Delete `index[val]` if empty, pop the array's last slot, return `true`.
- `getRandom()`: return `l[random index in [0, len(l)))`.

```text
insert(val):
    index[val].add(len(l))
    l.append(val)
    return len(index[val]) == 1

remove(val):
    if val not in index: return false
    idx = any element of index[val]
    last = len(l) - 1
    lastVal = l[last]
    l[idx] = lastVal
    index[val].remove(idx)
    index[lastVal].remove(last)
    if idx != last: index[lastVal].add(idx)
    if index[val] is empty: delete index[val]
    l.pop()
    return true

getRandom():
    return l[random(len(l))]
```

Invariants: `l` contains exactly the multiset, and `index[v]` is exactly the set of positions in `l` holding `v`. `insert` and the swap in `remove` preserve both - the swap only relocates one occurrence of `lastVal` and leaves every other position untouched. `getRandom` samples positions uniformly, and value `v` occupies `count(v)` of them, so its probability is `count(v) / size`, as required. Each operation touches a constant number of hash operations, hence average `O(1)`.

## Complexity

- **Time:** average `O(1)` per operation (hash map and hash set operations); worst case `O(n)` on pathological hashing.
- **Space:** `O(n)` for the array plus the index sets.

## Edge cases

- Inserting an existing value returns `false` but still adds an occurrence.
- Removing an absent value returns `false` and changes nothing.
- Removing the last occurrence deletes the value's map entry.
- Removing the element that is already last (`idx == last`): the swap is a no-op and the index must not be re-added.
- `getRandom` is only called when non-empty; the reference still returns `-1` for an empty collection.
- Negative values are fine - they are hash keys, not array indices.
