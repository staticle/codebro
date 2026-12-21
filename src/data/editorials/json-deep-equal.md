Given two values produced by `JSON.parse`, decide whether they are deeply equal: primitives by `===`, arrays element by element and in order, objects by the same keys with deeply equal values, key order irrelevant. Inputs can be `10^5` characters long and nested `1000` deep. The traps are comparing with `===` (only identical references) or with `JSON.stringify` (key order changes the string).

## Approach

The reference recurses on the structure:

- If `o1` is `null` or not an object, return `o1 === o2` - the primitive base case.
- If `typeof o1 !== typeof o2`, return `false` (an object can never equal a primitive).
- If exactly one is an array (`Array.isArray(o1) !== Array.isArray(o2)`), return `false`.
- Arrays: lengths must match, then every position must be deeply equal.
- Objects: `Object.keys` counts must match, then every key of `o1` must have deeply equal values in both.

```text
areDeeplyEqual(o1, o2):
    if o1 == null or typeof o1 != "object":
        return o1 === o2
    if typeof o1 != typeof o2:
        return false
    if isArray(o1) != isArray(o2):
        return false
    if isArray(o1):
        if len(o1) != len(o2): return false
        for i in 0..len(o1)-1:
            if not areDeeplyEqual(o1[i], o2[i]): return false
        return true
    keys1 = Object.keys(o1)
    keys2 = Object.keys(o2)
    if len(keys1) != len(keys2): return false
    for key in keys1:
        if not areDeeplyEqual(o1[key], o2[key]): return false
    return true
```

For objects the key sets are compared indirectly: equal counts plus a match for every key of `o1` forces the sets to coincide - if `o2` lacked a key, its value would be `undefined`, which no JSON value can equal (a `null` there fails the base case). Key order never enters the comparison.

Correctness by induction on depth: primitives are compared by `===`, which is deep equality for them; arrays are equal exactly when lengths and all elements match; objects exactly when they have the same keys and matching values. Each recursive call goes strictly deeper into a finite structure, so the induction terminates. The `typeof` and array guards ensure both values are compared as the same kind before any indexing.

## Complexity

- **Time:** `O(S)` where `S` is the combined size of both inputs - every value is visited once and every object's keys enumerated once.
- **Space:** `O(D)` recursion stack, where `D` is the nesting depth (at most `1000`).

## Edge cases

- `null` vs `null`: `true`; `null` vs `{}` or `[]`: `false` (first branch).
- `[1]` vs `{"0": 1}`: `false` via the array check.
- `{}` vs `[]`: `false`, same reason.
- Same keys in different insertion order: `true`.
- `[1, 2]` vs `["1", 2]`: `false` - element types differ, caught by the base case.
- Empty containers: `[]` equals `[]`, `{}` equals `{}`, but they do not equal each other.
- Numbers `1` and `1.0` are both `1` after parsing, so they compare equal.
- Deep nesting near `1000`: recursion is bounded by the input depth, though a stack-limited engine may still prefer an iterative version.
