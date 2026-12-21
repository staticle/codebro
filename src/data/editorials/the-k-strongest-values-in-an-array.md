Each value's strength is measured against the array's **centre** `m`, the element at index `(n-1)/2` of the sorted array (the lower median when `n` is even): larger `|x - m|` wins, and equal distance is broken in favor of the larger value. Return any `k` strongest values, in any order. With up to `10^5` elements a quadratic selection is out, and the traps are sorting by absolute difference without the tie-break, or assuming the centre is the average rather than the sorted middle.

## The key observation

Once `m` is known, "stronger" is a total order: compare `(-|x-m|, -x)` lexicographically. Every element has a fixed key, so sorting by that key and taking the first `k` is exactly the definition. The tie-break matters: for `arr = [1,2,3,4,5]` and `k = 2`, both `1` and `5` are at distance 2 from `m = 3`, but `5` is stronger.

## Approach

1. Sort `arr` ascending and read `m = arr[(n-1) >> 1]`.
2. Sort again with the key `(-|x - m|, -x)`, equivalently a comparator that prefers larger distance and then larger value.
3. Return the first `k` elements.

```text
getStrongest(arr, k):
    sort(arr)
    m = arr[(len(arr) - 1) / 2]
    sort(arr, key = x -> (-abs(x - m), -x))
    return arr[0 .. k-1]
```

The first sort makes the centre exactly the middle element as defined. The key is a total order on values: two distinct values always differ in at least one component, and equal values have equal keys, so their relative order is irrelevant. Hence the sorted order lists values from strongest to weakest, and the prefix of length `k` is a set of `k` strongest values. The answer may be returned in that order or any other.

## Complexity

- **Time:** `O(n log n)` - two sorts dominate; computing `m` and slicing are linear.
- **Space:** `O(1)` extra beyond the sort's own storage (`O(log n)` typically), plus the `O(k)` result.

## Edge cases

- `k = n`: every value is returned.
- All values equal: distance 0 for all, the tie-break is irrelevant, any `k` copies are correct.
- Even `n`: the definition uses index `(n-1)/2`, the lower median - e.g. `[-7,3,17,22]` gives `m = 3`, not `17`.
- Negative values: `abs` handles them, and the tie-break still prefers the larger (less negative) value.
- Exact distance ties: the larger value is chosen, as with `[5,1]` in the first example.
