Given `keysArr` and `valuesArr` of equal length, build an object mapping each key to the value at the same index, excluding any key that already appeared at an earlier index, and converting non-string keys with `String()`. This is a JavaScript/TypeScript API problem, not an algorithm. The naive traps are `obj[key] = value` (which lets later duplicates overwrite the first value), `if (obj[key])` or `key in obj` as the duplicate check (both see inherited properties like `"toString"`, and the first also fails for falsy stored values), and `obj.hasOwnProperty(key)` after a key literally named `"hasOwnProperty"` was stored - the method has been shadowed.

## Approach

```text
createObject(keysArr, valuesArr):
    ans = {}
    for i in 0 .. length(keysArr) - 1:
        k = String(keysArr[i])
        if OwnProperty(ans, k):
            continue
        DefineOwn(ans, k, valuesArr[i])
    return ans
```

`OwnProperty` is `Object.prototype.hasOwnProperty.call(ans, k)`: it asks about own properties only, and `.call` borrows the original method so a stored key named `"hasOwnProperty"` cannot shadow it. `DefineOwn` is `Object.defineProperty(ans, k, {value, writable: true, enumerable: true, configurable: true})`. Plain assignment is enough for ordinary keys, but not for `"__proto__"`: assignment invokes the inherited setter and changes the object's prototype instead of creating a property, while `defineProperty` always creates an own data property.

The invariant is that after iteration `i`, `ans` has exactly one own enumerable property for each distinct string among `keysArr[0..i]`, holding the value of that string's first occurrence. It starts empty. If `k` is already own, the pair is skipped, so the first value survives; otherwise it is defined, adding exactly the new key. Because `"1"` and `1` both become `"1"`, cross-type duplicates are handled by construction. At the end every index has been considered once, so the result is exactly the requested object.

## Complexity

- **Time:** `O(n)` expected - one string conversion and one property lookup or definition per pair.
- **Space:** `O(n)` for the resulting object.

## Edge cases

- Empty arrays: the loop does not run and `{}` is returned.
- `["1", 1, false]` with `[4, 5, 6]`: `1` and `"1"` collide (first wins, value 4), and `false` becomes `"false"` with value 6.
- A key named `"__proto__"`: must become an own property, not a prototype change.
- Keys named `"toString"` or `"constructor"`: inherited, hence not own, so they are inserted.
- A key named `"hasOwnProperty"`: the duplicate check must still work afterwards.
- Values may be `undefined`, `null`, arrays or objects - they are stored untouched.
- Property enumeration order is not part of the contract (integer-like keys enumerate first in JS), so compare objects by content, not by `JSON.stringify` order.
