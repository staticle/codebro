This is a JavaScript closure problem rather than an algorithm: `expect(val)` returns an object of two closures, `toBe` and `notToBe`, that capture `val`. `toBe(other)` returns `true` when `val === other` and otherwise throws an `Error` with the exact message `"Not Equal"`; `notToBe(other)` returns `true` when they differ and throws `"Equal"` when they match. The constraints that matter are the API contract: strict equality, the exact error messages, and a fresh independent object per call. The naive traps are using `==` (so `5` would match `"5"`, and `null` would match `undefined`), returning `false` instead of throwing, or swapping the two messages.

## Approach

```text
function expect(val):
    return {
        toBe(other):
            if val !== other: throw new Error("Not Equal")
            return true
        notToBe(other):
            if val === other: throw new Error("Equal")
            return true
    }
```

The two methods are closures over the parameter `val`, and each call to `expect` creates a new environment, so different expectations never share state. `toBe` is the strict-equality predicate with a failing branch that throws; `notToBe` is its negation. The object literal is returned directly, so the caller gets exactly the two functions the contract names.

For any `other`, `toBe` returns `true` exactly when `val === other` and throws exactly when `val !== other`, which is the specified behavior; `notToBe` returns `true` exactly when `val !== other` and throws exactly when `val === other`. Each thrown `Error` carries the required message. Because `===` is reflexive, `expect(v).toBe(v)` always succeeds and `expect(v).notToBe(v)` always throws.

## Complexity

- **Time:** $O(1)$ per call - a single strict comparison.
- **Space:** $O(1)$ - one object holding two closures that capture one value.

## Edge cases

- `NaN`: `NaN !== NaN`, so `toBe(NaN)` throws and `notToBe(NaN)` returns `true` - strict equality semantics.
- `0` and `-0`: `0 === -0`, so `toBe` succeeds.
- Objects and arrays: compared by reference; `expect({}).toBe({})` throws, while `expect(o).toBe(o)` succeeds.
- `null` versus `undefined`: not strictly equal, so `toBe` throws.
- `5` versus `"5"`: different types, so `toBe` throws.
- `undefined` as the expected value: works - the check compares values, not truthiness.
