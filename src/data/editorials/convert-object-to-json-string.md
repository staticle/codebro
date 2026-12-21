Given a valid JSON value - string, number, array, object, boolean or null - return its JSON text with no extra spaces and keys in `Object.keys` order, without using `JSON.stringify`. Nesting reaches 1000 levels and the output up to `10^5` characters. The naive traps are the type checks: `typeof null === 'object'`, arrays are objects too, and object keys must be quoted while numbers must not be.

## Approach

The reference is a recursive dispatcher on the value's type, one branch per JSON kind:

1. `null` first - before any `typeof` check, since it lies.
2. Strings get surrounding double quotes.
3. Numbers and booleans use `toString()` - `true`, `-12`, `0`.
4. `Array.isArray` before the object branch: serialize each element and join with commas inside brackets.
5. Objects: map entries to `serialize(key) + ':' + serialize(value)`, joined with commas inside braces.
6. The final branch returns `''` for anything else; the constraints exclude it.

`Object.entries` iterates in insertion order, the same order `Object.keys` returns, so keys come out as required.

```text
jsonStringify(v):
    if v == null: return "null"
    if type(v) == string: return '"' + v + '"'
    if type(v) == number or type(v) == boolean: return string(v)
    if isArray(v): return "[" + join(map(jsonStringify, v), ",") + "]"
    if type(v) == object:
        return "{" + join(map(e => jsonStringify(e.key) + ":" + jsonStringify(e.value), entries(v)), ",") + "}"
    return ""
```

Structural induction on the value gives correctness. For primitives the output is exactly the JSON token. For an array or object, the children are valid JSON by induction, the separators are the only ones JSON permits (`,` between items, `:` between key and value), and the brackets delimit them - so the result is valid JSON that parses back to an equal value. The empty cases follow from the joins: `[].join(',')` is `''`, giving `[]` and `{}`. Key order is preserved because both `Object.entries` and `Object.keys` use insertion order.

## Complexity

- **Time:** `O(N)` where `N` is the output length - every node is visited once and every character is emitted once.
- **Space:** `O(D)` for the recursion stack, `D` being the nesting depth (at most 1000), plus `O(N)` for the output.

## Edge cases

- `null` at top level: `null` - the null check must precede the `typeof object` branch.
- Empty array and object: `[]` and `{}`.
- Booleans and numbers as top-level values: `true`, `-12`.
- Deeply nested containers: recursion handles any depth up to the limit.
- Strings containing quotes or backslashes would need escaping; the constraints allow only alphanumerics, so the reference skips it - a general implementation must not.
- Keys are strings and go through the same string branch, so they are quoted.
- Array elements are never `undefined` (valid JSON input), so holes and `undefined` need no special case.
- Depth 1000 stays within the JS recursion limits; the C# reference builds an explicit stack instead to avoid the larger frames.
