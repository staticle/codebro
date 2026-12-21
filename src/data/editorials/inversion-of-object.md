`invertObject(obj)` takes a JSON object or array whose values are all strings and returns an object mapping each value back to the key (or keys) that produced it. Arrays participate as objects, so their indices `"0"`, `"1"`, ... become the inverted values, and the result is always a plain object. When several keys share a value, that value maps to an array of those keys. The input reaches $10^5$ characters, so a single pass with constant work per key is the target. The traps are special-casing arrays, keeping only the last duplicate, and breaking on values such as `"__proto__"`.

## Approach

- Enumerate own enumerable keys with `Object.keys(obj)`; for an array this yields the index strings in order.
- Read the value as an own property.
- If the value is not yet an own key of the result, store the key.
- Otherwise, if the stored entry is already an array, push the key; else replace it with `[previous, key]`.
- Return the result.

The TypeScript reference routes every read and write through `own` (`Object.getOwnPropertyDescriptor(...).value`) and `set` (`Object.defineProperty`). Plain assignment `ans[value] = key` is wrong for `value = "__proto__"`: it triggers the prototype setter instead of creating an own property, and a plain read then returns `Object.prototype`. `defineProperty` always creates an ordinary own data property. The membership test uses `hasOwnProperty.call` rather than `in`, so inherited names like `"constructor"` or `"toString"` are not mistaken for existing entries. The Python reference does the same with a dict and `value in inverted`.

```text
invertObject(obj):
    ans = {}
    for key in Object.keys(obj):
        val = own(obj, key)
        if hasOwn(ans, val):
            prev = own(ans, val)
            if isArray(prev): prev.push(key)
            else: set(ans, val, [prev, key])
        else:
            set(ans, val, key)
    return ans
```

Invariant: after processing the first `t` keys, for every value `v` seen so far `ans[v]` is the single key if `v` occurred once, and otherwise the array of all its keys in the order they were enumerated; values not seen have no own entry. Adding a new key either creates the entry (first occurrence) or appends to the existing array, extending the invariant by one key, and later keys never disturb earlier entries. At the end `t` is the number of own keys, so every value maps to exactly all of its keys.

## Complexity

- **Time:** `O(N)` where `N` is the number of own keys - each key is read and inserted once and array appends are amortized `O(1)`.
- **Space:** `O(N)` for the inverted entries, plus `O(N)` for the key list from `Object.keys`.

## Edge cases

- Three or more keys with the same value: the entry grows to an array of all of them, in order.
- Array input: the output is an object such as `{"1": "0", "2": "1"}`; it is never an array.
- Value `"__proto__"`: needs `defineProperty`, otherwise the entry silently disappears into the prototype.
- Value `"constructor"` or `"toString"`: `hasOwnProperty` prevents a false duplicate.
- Single key: the entry is a plain string, not a one-element array.
- Empty object: returns an empty object.
- Values are guaranteed strings, so the array-versus-string check on the stored entry is unambiguous.
