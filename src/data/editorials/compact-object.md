This is a JavaScript problem about rebuilding a JSON value without its falsy contents: a compact object keeps the same shape but drops every key (or array slot) whose value is falsy by `Boolean(value)` - `false`, `0`, `""`, `null`, and in general `undefined`, `NaN`, `-0`, `0n`. The operation is recursive: nested objects and arrays are compacted too. Since the input is `JSON.parse` output, only `false`, `0`, `""`, `null` and `-0` can actually be falsy. The naive traps are deleting while iterating, forgetting recursion, and filtering arrays after mapping instead of before - an element like `[0]` is truthy on entry but compacts to `[]`, and that empty array must be kept.

## Approach

Treat values by kind. Non-objects, including `null`, are returned unchanged. For arrays, `filter(Boolean)` removes falsy elements first, then `map(compactObject)` compacts the survivors; the order matters, because filtering first keeps `[0]` as `[]`, while mapping first would produce `[]` and a later filter would delete it. For objects, iterate `Object.entries`, keep only entries whose value is truthy, and store `compactObject(value)` under the same key. The write goes through a `set` helper using `Object.defineProperty` instead of `acc[key] = value`, because a JSON key may be `"__proto__"`: plain assignment would change the result's prototype instead of creating an own property.

```text
function compactObject(v):
    if v is null or typeof v != "object": return v
    if Array.isArray(v):
        return v.filter(Boolean).map(compactObject)
    acc = {}
    for (key, value) in Object.entries(v):
        if value:  # truthy
            set(acc, key, compactObject(value))
    return acc
```

By structural induction on the JSON value: primitives are already compact and unchanged. For an array, exactly the truthy elements survive the filter, each replaced by its compacted form; for an object, exactly the truthy-valued keys survive and their values are compacted. In both cases the result has the same shape with every falsy leaf removed, and every retained container is compacted recursively - including containers that become empty, which are truthy and therefore stay. Hence the output is exactly the compact version of the input.

## Complexity

- **Time:** $O(N)$ where $N$ is the number of nodes in the JSON structure - each node is visited once.
- **Space:** $O(D)$ recursion depth plus $O(N)$ for the rebuilt output.

## Edge cases

- Top-level primitive: returned as-is; the reference only compacts containers.
- Empty array or object: stays as `[]` or `{}`.
- Nested `[0]` inside an array: becomes `[]` and is kept.
- `"0"` and `[]` are truthy: kept.
- Mixed object/array nesting: handled by the kind dispatch at every level.
- `-0` (possible via `JSON.parse("-0")`) is falsy and dropped.
- Keys named `"__proto__"`: preserved as own properties by the `set` helper.
- Large input (up to $10^6$ characters): recursion depth is the nesting depth, not the size.
