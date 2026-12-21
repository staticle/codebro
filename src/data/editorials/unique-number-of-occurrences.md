Given an array, decide whether the number of occurrences of each distinct value is itself distinct across values. The naive trap is comparing values pairwise - with `d` distinct values that is `O(d^2)` - or confusing "all values are distinct" with "all counts are distinct": `[1, 2]` has distinct values but both occur once, so the answer is `false`.

## The key observation

Every occurrence count lies between 1 and `n`, and the question is only whether two distinct values ever share one. That is a collision question, and a hash set answers it: insert each count and watch for a repeat. Equivalently, compare the number of distinct counts against the number of distinct values - the two sizes differ exactly when there is a collision.

## Approach

Count frequencies with a hash map, then compare two sizes: the size of the set of counts against the number of keys in the map.

```text
cnt = {}
for x in arr:
    cnt[x] += 1
return len(set(cnt.values())) == len(cnt)
```

Two values have the same occurrence count exactly when the list of counts contains a duplicate, which happens exactly when the set of counts is smaller than the number of values. Equality of the sizes therefore means all counts are pairwise different; inequality exhibits a colliding pair. Note that the set is built over counts, not values: `[1,2,2,1,1,3]` has counts `{3,2,1}` and three keys, so it returns `true`, while `[1,2]` has counts `{1,1}` whose set has size 1 against 2 keys, so it returns `false`.

## Complexity

- **Time:** `O(n)` expected - one pass over the array to count, one pass over the map entries to build the set; hash operations are amortized `O(1)`.
- **Space:** `O(n)` for the frequency map and the count set, at most `d` entries each.

## Edge cases

- Single element: one count, always `true`.
- `[1, 2]`: both counts are 1, so `false`.
- All elements equal: one value, so `true`.
- All elements distinct: `n` values each counted once; `true` only when `n = 1`.
- Negative values: hash keys handle them.
- Length up to 1000: any `O(n^2)` check would also pass, but the linear one is cleaner.
