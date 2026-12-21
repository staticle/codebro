Given an arbitrary value `obj` and an arbitrary `classFunction`, return whether `obj` is an instance of that class or any superclass - meaning the object has access to the class's methods. Nothing is constrained: either argument can even be `undefined`, which is exactly why the obvious `obj instanceof classFunction` is the trap. JavaScript throws a `TypeError` when the right side has no prototype, and `instanceof` also requires the left side to be an object.

## Approach

Walk the prototype chain yourself:

1. If `classFunction` is `null` or `undefined`, return `false`.
2. Starting from `obj`, repeatedly take `Object.getPrototypeOf(current)`.
3. Return `true` as soon as that prototype is exactly `classFunction.prototype`.
4. Stop when the chain reaches `null` and return `false`.

```text
checkIfInstanceOf(obj, classFunction):
    if classFunction is null or undefined:
        return false
    while obj is not null and obj is not undefined:
        proto = Object.getPrototypeOf(obj)
        if proto === classFunction.prototype:
            return true
        obj = proto
    return false
```

`Object.getPrototypeOf` boxes primitives, so `checkIfInstanceOf(5, Number)` is `true` - the chain of `5` starts at `Number.prototype` - which matches "has access to the class's methods". `checkIfInstanceOf(Date, Date)` is `false`: the chain of the `Date` function is `Function.prototype`, then `Object.prototype`, then `null`, and `Date.prototype` is not on it.

Invariant: at the top of each iteration, `obj` is a node of the original value's prototype chain (or the boxed original), and every earlier node was already checked. If `classFunction.prototype` is on the chain we return `true`; otherwise the loop ends at `null` and it appears nowhere, so `false` is correct. This is the definition of `instanceof` without its throwing cases.

## Complexity

- **Time:** `O(d)` where `d` is the prototype-chain depth - a small constant for built-ins, bounded by class nesting.
- **Space:** `O(1)` - only the current node is stored.

## Edge cases

- `obj` is `null` or `undefined`: the loop never runs, answer `false`.
- `classFunction` is `null` or `undefined`: guarded, answer `false` instead of a `TypeError`.
- Primitive `obj`: boxed by `getPrototypeOf`, e.g. `"x"` is an instance of `String`.
- `classFunction` without a `prototype` (arrow function, bound function, plain object): no chain node ever equals `undefined`, answer `false`.
- Subclass instances match the subclass and every ancestor class.
- `new Date()` versus `Date` is `true`, while the `Date` constructor itself is `false`.
