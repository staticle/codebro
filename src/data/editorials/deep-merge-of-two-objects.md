This is a JavaScript value-manipulation problem rather than an algorithm: `deepMerge(obj1, obj2)` returns a deep merge of two `JSON.parse` outputs, where objects merge key by key, arrays merge index by index, and `obj2` wins at any leaf. The API contract is the hard part - the result must keep every key of either input, recursively merge shared keys, and use the longer array length. The naive traps are a shallow `Object.assign` (shared keys are replaced, not merged, and arrays are swapped wholesale), treating `null` as an object (`typeof null === 'object'`), spreading an array into an object or vice versa, and assigning `obj1[key] = value` when `key` is `"__proto__"`, which mutates the prototype instead of creating an own property.

## Approach

Recurse over both values:

- If either value is not a non-null object, return `obj2` - the leaf rule.
- If exactly one of them is an array, the types disagree, so return `obj2`.
- Otherwise both are objects (or both arrays): iterate `Object.keys(obj2)`, recursively merge `obj1[key]` with `obj2[key]`, and write the result back into `obj1`. Keys only in `obj1` are left untouched; keys only in `obj2` are added by the recursion against `undefined`.
- Return `obj1` - the merge mutates and returns the first argument, which is the reference's contract.

```text
deepMerge(a, b):
    if a is not object or b is not object: return b
    if isArray(a) != isArray(b): return b
    for key in Object.keys(b):
        merged = deepMerge(own(a, key), own(b, key))
        if isArray(a): a[key] = merged
        else: defineOwn(a, key, merged)
    return a
```

Two helpers matter. `own(target, key)` reads the value through `Object.getOwnPropertyDescriptor(...)?.value`, so a key inherited from `Object.prototype` is never mistaken for a real input key and a missing key is simply `undefined`. `set(target, key, value)` uses `Object.defineProperty` with `writable`, `enumerable` and `configurable` all true, creating a genuine own data property - even for `"__proto__"`, which a normal assignment would route to the prototype setter. Arrays take the plain index assignment because numeric indices are safe.

Correctness is by induction over the JSON structure: for a leaf the second value must win, and for containers every key of `obj2` is visited and either merged recursively (shared) or added (new), while `obj1`-only keys survive because they are never overwritten. Array lengths follow from iterating the longer set of keys, since the shorter side contributes `undefined` and yields the longer value.

## Complexity

- **Time:** `O(m1 + m2)`, the total number of nodes in both inputs - each value is visited once.
- **Space:** `O(d)` recursion depth `d` (JSON is a tree, no cycles).

## Edge cases

- `null` on either side: `isObj` is falsy, so `obj2` is returned.
- Object merged with array: types disagree, `obj2` wins.
- Top-level primitives: returned as `obj2` unchanged.
- Arrays of different lengths: the result takes the longer length.
- Nested arrays inside objects: handled by the same recursion, since array-ness is checked at every level.
- `"__proto__"` as a key: created as an own property, no prototype pollution.
- Empty object on either side: the other side's keys are all copied or merged.
