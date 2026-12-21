Given an object or array produced by `JSON.parse`, report whether it has no entries: no key-value pairs for an object, no elements for an array. The input can serialize to `10^5` characters, and the follow-up asks for `O(1)` time - which rules out the obvious `Object.keys(obj).length === 0`: it materializes an array of every key, costing `O(n)` time and `O(n)` space just to answer a yes/no question. Comparing against `"{}"` is also wrong, because arrays stringify to `"[]"` and `[null, false, 0]` is a non-empty array.

## Approach

The reference uses a `for...in` loop as an existence test:

```text
isEmpty(obj):
    for key in obj:
        return false
    return true
```

`for...in` enumerates the keys of an object and the indices of an array (JSON parsing yields plain objects and arrays with only own enumerable properties, so there is nothing inherited to worry about). If the body ever runs, at least one entry exists, so the answer is `false`; if the loop finishes without a single iteration, there are no entries, so the answer is `true`.

This is where the `O(1)` promise comes from: the loop returns on the *first* key, so a non-empty input does constant work, and an empty input has nothing to iterate. It never walks the whole structure. The Python reference spells the same idea out as `len(obj) == 0` for dictionaries, lists and strings, and `True` for scalars - a length lookup rather than a key enumeration.

Invariant: at the top of the loop, no key has been seen yet; the first key found is an immediate witness of non-emptiness, and exhausting the enumeration without a witness proves there is none. Both branches return the negation of "has at least one entry", which is exactly emptiness.

## Complexity

- **Time:** `O(1)` - at most one loop iteration, because the body returns.
- **Space:** `O(1)` - no key array is allocated.

## Edge cases

- `{}` and `[]`: both empty, both return `true`.
- `[null, false, 0]`: non-empty - length 3 - even though every element is falsy; returns `false`.
- `{"x": null}`: one key, so `false`; checking values instead of keys would get this wrong.
- Objects whose only keys are numeric, or arrays with holes: JSON input has no holes and indices are enumerable, so both are handled.
- `null`, numbers or strings are outside the stated constraints; `for...in` over them simply iterates nothing (or, for a string, its character indices), matching the reference's permissive behavior.
