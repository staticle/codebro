`delayAll(functions, ms)` returns a new array of functions. Each returned function, when invoked, must produce a promise that settles with the outcome of the corresponding original function after an additional `ms` milliseconds, preserving order and rejection. This is a closure problem: `delayAll` itself must not run anything - the delay and the call belong to each invocation of the returned wrapper. The naive traps are calling the originals immediately and delaying only their results, delaying resolution but not rejection, and creating one shared timer.

## Approach

- Map each `fn` to an `async` wrapper.
- The wrapper first awaits a timer promise `new Promise(resolve => setTimeout(resolve, ms))`.
- Only then it returns `fn()`. Inside an `async` function, returning a promise adopts it: the value passes through and a rejection becomes the wrapper's rejection.
- If `fn` throws synchronously, the `async` wrapper converts the throw into a rejection.

```text
delayAll(functions, ms):
    return functions.map(fn =>
        async function ():
            await new Promise(resolve => setTimeout(resolve, ms))
            return fn())
```

The API contract: the result has the same length and order as the input; `ms` applies per call, not once for the array; each invocation creates its own timer, so wrappers can run concurrently and can be called many times, each time calling `fn` once. The wrapper invokes `fn` with no receiver, so a method that depends on `this` must be pre-bound. A wrapper that is never called creates no timer, and the delay is additional to whatever time `fn`'s own promise takes.

For index `i`, the wrapper does not call `functions[i]` until `ms` milliseconds after it is invoked, and the returned promise settles exactly when the adopted promise settles, with the same value or reason. `setTimeout` fires its callback once, so the timer promise resolves once and the awaiting wrapper proceeds once. Because the wrapper awaits before calling, the original function's internal latency starts after the delay, giving a total settlement time of at least `ms` plus the original's. Since the wrapper is `async`, every outcome - value, rejected promise, synchronous throw - becomes a settled promise of the wrapper, never a synchronous throw at call time.

## Complexity

- **Time:** `O(f)` to build the wrappers (`f = functions.length`), then `O(1)` per invocation plus the `ms` wall-clock delay and the original promise's duration.
- **Space:** `O(f)` for the returned array, plus `O(1)` per pending invocation (one timer and one promise).

## Edge cases

- `fn` rejects: the wrapper rejects with the same reason, after the delay.
- `fn` throws synchronously: the wrapper rejects with that error.
- `fn` returns a plain value: the wrapper resolves with it.
- `ms = 0`: still deferred, because `setTimeout` is a macrotask - the wrapper never settles synchronously.
- Multiple calls to the same wrapper: independent timers and independent calls of `fn`.
- Wrapper never called: no timer and no side effect.
- Functions that use `this`: the wrapper calls `fn()` unbound.
