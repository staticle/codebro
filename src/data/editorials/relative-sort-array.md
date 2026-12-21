Given `arr1` and the distinct array `arr2`, whose elements all appear in `arr1`, reorder `arr1` so that elements present in `arr2` follow `arr2`'s order and everything else comes after them in ascending order. Duplicates must be preserved. The naive trap is to sort `arr1` first - that destroys the relative order - or to scan `arr2` for every element, which is `O(n * m)`. Values are bounded by 1000, so a counting sort also works, but a rank-keyed sort is the general shape.

## Approach

- Build a map `rank: value -> index in arr2`.
- Give every element of `arr1` a key pair `(rank, value)`, where elements not in `arr2` get `rank = arr2.length`, larger than every real rank.
- Sort the pairs lexicographically: first by rank, then by value.
- Write the values back in order.

Sorting `(rank, value)` pairs is what the Java, C++, JavaScript, TypeScript and Go references do. The Python reference collapses the pair into one integer key, `pos.get(x, 1000 + x)`: real elements get their index, while extras get `1000 + x`, which is above every index and ordered by value - this relies on `arr1[i] <= 1000`.

```text
rank = {v: i for i, v in enumerate(arr2)}
pairs = [(rank.get(x, len(arr2)), x) for x in arr1]
sort pairs
return [x for (_, x) in pairs]
```

For two elements in `arr2`, rank order equals `arr2` order. An element of `arr2` beats an extra because its rank is `< len(arr2)`. Extras tie on rank, so the value tie-break sorts them ascending. The composite key is total (pairs of distinct values always differ), so the output is exactly the requested order, and multiplicity is preserved because each occurrence contributes one pair.

## Complexity

- **Time:** `O(n log n)` - sorting `n = arr1.length` pairs, plus `O(m)` to build the map.
- **Space:** `O(n + m)` - the pairs and the rank map.

## Edge cases

- `arr2` contains every element: the output is `arr1` grouped in `arr2` order.
- Duplicates of an element in `arr2` stay together; their internal order does not matter.
- `arr1 = [28,6,22,8,44,17], arr2 = [22,28,8,6]` gives `[22,28,8,6,17,44]`.
- Values up to 1000 are exactly why `1000 + x` is a safe composite key in the Python version.
- If no element matched `arr2` (not possible under the constraints), the result would simply be `arr1` sorted ascending.
