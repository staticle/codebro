`makeImmutable(obj)` takes a JSON object or array and returns a version where any mutation throws - a *string*, not an `Error`: `Error Modifying: ${key}` for object writes, `Error Modifying Index: ${index}` for array writes, and `Error Calling Method: ${methodName}` when one of `pop`, `push`, `shift`, `unshift`, `splice`, `sort`, `reverse` is called. The naive trap is `Object.freeze`: it is shallow, silently ignores writes in non-strict code instead of throwing, cannot distinguish the three messages, and does not intercept method calls at all. The contract needs `Proxy`.

## Approach

- `dfs(obj)` walks every property; if a value is a non-null object, replace it with `dfs(value)`.
- Arrays get two layers of protection: each of the seven mutators is replaced by a proxy whose `apply` trap throws the method message, then the array itself is wrapped in a proxy whose `set` trap throws the index message.
- Plain objects are wrapped in a proxy whose `set` trap throws the key message.
- Order matters: the mutators are installed before the array proxy exists, so they can be retrieved normally and intercepted on call.

```text
fn = ['pop', 'push', 'shift', 'unshift', 'splice', 'sort', 'reverse']

arrayHandler.set(_, prop):  throw `Error Modifying Index: ${prop}`
objectHandler.set(_, prop): throw `Error Modifying: ${prop}`
fnHandler.apply(target):    throw `Error Calling Method: ${target.name}`

dfs(obj):
    for key in obj:
        if typeof obj[key] == 'object' and obj[key] != null:
            obj[key] = dfs(obj[key])
    if Array.isArray(obj):
        for f in fn:
            obj[f] = new Proxy(obj[f], fnHandler)
        return new Proxy(obj, arrayHandler)
    return new Proxy(obj, objectHandler)

return dfs(obj)
```

Invariant: every object reachable from the returned value sits behind a proxy with the handler matching its kind, and every nested object was wrapped before its parent. Reads are not trapped, so non-mutating operations (`Object.keys`, `map`, `slice`, indexing) behave normally. A write to a plain object triggers `set` with the key, producing the first message; a write to an array - a numeric index, or even `arr.length = 0` - produces the second. Calling a mutator retrieves the function proxy and triggers `apply` before any write happens, producing the third. Without that layer, `push` would run with the array proxy as `this`, its index write would hit `set`, and the message would be wrong. JSON input is acyclic, so the recursion terminates.

## Complexity

- **Time:** `O(N)` to build, where `N` is the total number of keys and values (bounded by the JSON length, `10^5`); `O(1)` per attempted mutation.
- **Space:** `O(N)` for the proxies plus `O(depth)` recursion.

## Edge cases

- Assigning the same value still throws - `set` fires regardless of the value.
- Adding a brand-new key throws `Error Modifying: newKey`.
- Nested arrays and objects are immutable too, not just the top level.
- `arr.map(...)`, `arr.slice(...)`, `arr.indexOf(...)` still work - only the seven mutators are trapped.
- `Array.prototype.push.call(arr, 4)` bypasses the method proxy and hits the array `set` trap instead - a different message, but still an error.
- `Object.keys(obj)` returns the original keys.
- Functions are not recursed into (`typeof` is `"function"`), which is fine because JSON contains none.
- `delete obj.x` is not intercepted by the reference; the specification defines only the three error cases above.
