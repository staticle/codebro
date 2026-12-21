`sortBy(arr, fn)` receives an array and a function, and must return the array sorted in ascending order of `fn`'s output - not of the elements themselves. `fn` is a closure supplied by the caller and is opaque to `sortBy`: it might be the identity, a property reader like `d => d.x`, or an index selector like `x => x[1]`. The values it returns are numbers, and the statement guarantees no two elements produce the same number. The trap is sorting the raw values, or comparing `fn` applied to indices instead of elements; both ignore what the closure actually extracts.

## Approach

Delegate the ordering to the host sort, with a comparator that compares the two mapped values:

- `arr.sort((a, b) => fn(a) - fn(b))` - the reference returns this expression directly.

`fn` is called on elements, twice per comparison, and its result is used only to decide the sign: negative keeps `a` before `b`, positive swaps, zero leaves the pair alone (which cannot happen for distinct elements given the uniqueness guarantee). The sort is in place, so the input array is both mutated and returned; the judge only inspects the return value.

```text
sortBy(arr, fn):
    return arr.sort(compare a, b:
        return fn(a) - fn(b)
    )
```

Invariant: after sorting, for every adjacent pair `fn(result[i]) <= fn(result[i+1])`, because the comparator is a valid total order - `fn` maps each element to a distinct number and numeric comparison is transitive. A sequence sorted by that comparator is sorted by the mapped values, and since the mapping is injective the order is unique: any correct answer must match it. The comparator never inspects anything but `fn`'s outputs, so it works for every closure the problem allows.

## Complexity

- **Time:** `O(n log n)` comparisons, each costing two calls to `fn`; with an expensive closure the total is `O(n log n * T(fn))`.
- **Space:** `O(log n)` to `O(n)` auxiliary depending on the engine's sort implementation (V8 uses TimSort, `O(n)` worst case), plus whatever `fn` allocates.

## Edge cases

- Identity closure: behaves like a plain numeric ascending sort - `.sort()` without a comparator would compare strings and put `10` before `9`.
- Property or index accessors: the element itself is passed, so `fn` must handle every element shape.
- Negative outputs: the sign of the difference handles them correctly, unlike a comparator that returns a boolean.
- Single element: sorting is a no-op.
- Side-effecting closures: `fn` may run many times per element, so it must be pure; the reference gives no call-count guarantee.
- Large inputs (`5 * 10^5`): `O(n log n)` is required, and an insertion-sort-style approach would time out.
