Given `fn`, return a curried version: it accepts arguments in any grouping - `c(1)(2)(3)`, `c(1, 2)(3)`, `c(1)(2, 3)` or `c(1, 2, 3)` - returning another curried function until enough arguments have been supplied, then returning what `fn` would have returned. The arity is `fn.length`, the number of explicitly declared parameters; the constraints guarantee every parameter is declared and that the total supplied arguments equal it. The naive trap is hardcoding an arity, or returning `fn` itself when the arity is not yet met and losing the arguments already collected.

## Approach

The reference keeps an accumulator and decides on every call:

1. `curry(fn)` returns `curried`.
2. `curried(...args)`: if `args.length >= fn.length`, invoke `fn(...args)`.
3. Otherwise return `(...nextArgs) => curried(...args, ...nextArgs)` - a closure holding the arguments so far.

Using `>=` rather than `===` forwards extra arguments instead of dropping them; the tests never need it, but it matches how a direct call to `fn` behaves. Zero-arity functions fall out of the same rule: `0 >= 0`, so the first call invokes immediately, even with no arguments.

```text
curry(fn):
    curried(acc):
        if length(acc) >= fn.length:
            return fn(...acc)
        return (...more) => curried(acc ++ more)
    return (...args) => curried(args)
```

Invariant: a pending `curried(acc)` holds exactly the arguments supplied since the last invocation, in order. Each partial call concatenates the new arguments onto `acc`, and the spread never mutates the old array; when the count reaches the arity, `fn` receives exactly the flattened argument list. Therefore every grouping of the same list produces the same call to `fn` and the same result. A zero-parameter `fn` is invoked on the first call, so `curriedLife()` is `42`. Because every partial call allocates a fresh array, reusing a partial - `const f = c(1); f(2); f(3)` - does not interfere with itself.

## Complexity

- **Time:** `O(1)` to decide, plus `O(a)` to copy the accumulated arguments on each call; a chain of single-argument calls copies `1+2+...+a`, i.e. `O(a^2)` in the worst case.
- **Space:** `O(a)` per pending closure; retaining every intermediate partial can pin `O(a^2)` in total.

## Edge cases

- `fn.length === 0`: invoked immediately, even by `c()`.
- Empty calls: `c()()(1, 2, 3)` - empty groups add nothing to the accumulator.
- One group with all arguments: behaves exactly like `fn`.
- Extra arguments: forwarded because of `>=`; harmless under the constraints.
- Default or rest parameters would make `fn.length` undercount - the constraints guarantee explicit parameters, so this never arises.
- Reused partials: each returned closure captures its own array, so branches are independent.
