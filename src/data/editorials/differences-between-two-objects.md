This is a JavaScript problem about recursively comparing JSON values rather than an algorithm. `objDiff(obj1, obj2)` returns a new object containing only keys present in both inputs whose values changed, each mapped to `[oldValue, newValue]`; added or removed keys are ignored, and arrays are compared as objects whose keys are indices. The naive traps are comparing with `JSON.stringify` (key order would then matter even though `{"a":1,"b":2}` and `{"b":2,"a":1}` are the same object), shallow-comparing, reporting added or removed keys, and treating arrays as atomic instead of index-keyed.

## Approach

The reference recurses on pairs of values. If `type(obj1) !== type(obj2)` - where `type` is `Object.prototype.toString.call(v)` sliced to `Object`, `Array`, `Null`, `Number`, `String`, `Boolean` - the values are irreconcilable and the whole pair becomes a leaf difference `[obj1, obj2]`; this is what distinguishes arrays from plain objects, since both have `typeof "object"`. If the values are not objects (`null` included), it returns `{}` when `obj1 === obj2` and `[obj1, obj2]` otherwise. Otherwise both are objects or both arrays: iterate the own keys of `obj1`, skip keys absent from `obj2`, recurse, and keep a sub-result only when it is non-empty.

Two helpers avoid a subtle bug: `own(target, key)` reads `Object.getOwnPropertyDescriptor(target, key).value`, and `set` writes through `Object.defineProperty`. A JSON document may legitimately contain a `"__proto__"` key; `obj["__proto__"]` reads the prototype and `acc["__proto__"] = v` mutates it, while the descriptor-based accessors treat it as an ordinary own property.

```text
function objDiff(a, b):
    if type(a) != type(b): return [a, b]
    if not isObject(a): return {} if a === b else [a, b]
    diff = {}
    for key in Object.keys(a):
        if not hasOwn(b, key): continue
        sub = objDiff(own(a, key), own(b, key))
        if Object.keys(sub).length > 0: set(diff, key, sub)
    return diff
```

By structural induction: two equal primitives produce `{}`, while two different primitives or values of different types produce the leaf pair `[a, b]`, exactly the required representation of a change. For two values of the same object kind, every shared key is compared recursively and included iff its difference is non-empty; keys in only one input are skipped by contract, and equal types mean array indices line up with array indices. Therefore the result is empty exactly when the shared structure is deeply equal, and otherwise mirrors the input shape with `[before, after]` at every changed leaf.

## Complexity

- **Time:** $O(N)$ where $N$ is the number of shared nodes visited, each shared key once, plus the cost of primitive comparisons.
- **Space:** $O(D)$ recursion depth plus $O(M)$ for the returned difference structure.

## Edge cases

- Same object with a different key order: `{}` - order is not compared.
- Key added in `obj2` or removed from `obj1`: ignored.
- `{a: {b: 1}}` versus `{a: [5]}`: object versus array, so `{a: [{b: 1}, [5]]}`.
- Arrays of different lengths: extra indices on either side are ignored; shared indices are compared.
- `null` versus `null`: same type, not an object, so `{}`.
- `null` versus `{}`: types `Null` and `Object` differ, so `[null, {}]`.
- A `"__proto__"` key: handled as a normal own property by the `own`/`set` helpers.
- Empty containers on both sides: `{}` - there are no leaf differences.
