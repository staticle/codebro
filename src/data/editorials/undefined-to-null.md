`obj` is a deeply nested object or array, and every `undefined` value inside it must become `null`, at any depth. This matters before serialization: `JSON.stringify` drops object properties whose value is `undefined` but writes `null` for `undefined` array entries, so the two containers behave inconsistently. The naive traps are a shallow top-level loop (misses nested values) and a `JSON.parse(JSON.stringify(obj))` round trip (returns a new value, not the object, and silently drops functions, converts `NaN`, and changes `Date`s). Also remember `typeof null === 'object'`.

## Approach

- Walk every enumerable key with `for (const key in obj)` - this covers array indices as well as object keys, so arrays need no special case.
- If `typeof obj[key] === 'object'`, recurse and assign the result back. This includes `null`, but iterating `null` yields no keys and it is returned unchanged, so no guard is needed.
- After that, if `obj[key] === undefined`, set it to `null`.
- Return `obj` - the same reference, mutated in place.

```text
undefinedToNull(obj):
    for key in obj:
        if typeof obj[key] == "object":
            obj[key] = undefinedToNull(obj[key])
        if obj[key] === undefined:
            obj[key] = null
    return obj
```

The contract is that the input object is mutated and returned; it is not a copy. Primitive inputs are tolerated: `for...in` over a number produces no keys, so the primitive is returned as-is - which is why the reference annotates calls like `undefinedToNull([undefined, undefined]) // [null, null]`.

Correctness is by induction over the nesting depth. Assume the recursive call returns its container with all nested `undefined` replaced. Then after the first `if`, each key holds either a fixed container or its original non-object value; the second `if` replaces every remaining `undefined`. Keys that are neither objects nor `undefined` are untouched. Every value in the structure is reached through exactly one key of its parent, so the induction covers all of them, and no non-`undefined` value is ever changed.

## Complexity

- **Time:** $O(m)$, where $m$ is the total number of keys across all nesting levels - each key is visited once.
- **Space:** $O(d)$ call stack for nesting depth $d$, and no other allocation; the mutation is in place.

## Edge cases

- Top-level array: `for...in` yields `"0"`, `"1"`, ..., and the array is returned mutated.
- Top-level primitive (the tests include numbers): returned unchanged, since it has no enumerable keys.
- `null` values: `typeof null === 'object'`, the recursion is a no-op, and the second check leaves `null` alone.
- Empty object or array: the loop body never runs, the same empty reference is returned.
- Sparse arrays: holes are not enumerable keys, so they stay holes (`JSON.stringify` renders them as `null` anyway).
- Extreme nesting: depth can approach the $10^5$ input bound, which can overflow the call stack - the C# reference uses an explicit stack for exactly this reason.
