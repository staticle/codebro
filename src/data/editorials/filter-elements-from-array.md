Given an integer array `arr` and a predicate `fn(n, i)`, return the elements for which the predicate is truthy, in their original order - the semantics of `Array.filter`, which must not be used. The predicate receives both the value and its index, and "truthy" means `Boolean(fn(...))`, not `=== true`. Lengths are at most 1000, so the only real questions are index passing, truthiness and not mutating the input.

## Approach

One left-to-right scan with an output array:

1. Create an empty `ans`.
2. For each index `i`, evaluate `fn(arr[i], i)`.
3. If the result is truthy, push `arr[i]`.

A fresh result array is what the reference does: the input is left untouched, unlike the in-place `map` reference.

```text
filter(arr, fn):
    ans = []
    for i = 0 to length(arr) - 1:
        if fn(arr[i], i):
            ans.push(arr[i])
    return ans
```

Invariant: after iteration `i`, `ans` holds exactly the elements `arr[j]` with `j < i` and `fn(arr[j], j)` truthy, in increasing `j` order. The base (no iterations) is the empty list, and each step appends the current element if and only if it qualifies, preserving order because `i` only increases. At the end `i = n` and `ans` is exactly the filtered array. Passing `i` matters: a predicate like `(n, i) => i === 0` keeps only the first element, and that index is the position in the original array, not in the result.

## Complexity

- **Time:** `O(n)` - the predicate runs exactly once per element.
- **Space:** `O(1)` besides the output; `O(n)` for the result in the worst case (every element passes).

## Edge cases

- Empty array: returns `[]`; the predicate is never called.
- Falsy predicate results: `0`, `''`, `null`, `undefined`, `NaN` and `false` all drop the element - e.g. `n => n + 1` drops `-1` because it returns 0.
- Non-boolean truthy results (an object, a non-zero number): the element is kept.
- Index-dependent predicates: the index is the original one.
- Predicates with side effects: called once per element in order, even for dropped ones.
- Duplicates and negative numbers are preserved as-is; no deduplication or sorting.
- The input array is not modified.
