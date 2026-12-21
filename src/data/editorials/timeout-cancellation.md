This is a JavaScript closure problem rather than an algorithm: `cancellable(fn, args, t)` schedules `fn(...args)` after `t` milliseconds and returns a `cancelFn` that cancels that pending call. The constraint that matters is the API contract - the returned function takes no arguments and its whole job is to act on the timer created earlier. The naive traps are calling `fn` immediately, forgetting to spread `args`, or returning a cancel function that sets a flag but never stops the timeout.

## Approach

`setTimeout(() => fn(...args), t)` returns a timer handle. The arrow function delays the call and spreads the argument array into positional parameters. Return the closure `() => clearTimeout(timer)`: the handle stays alive in the closure's environment even after `cancellable` has returned. `clearTimeout` is a no-op for a timer that already fired or was already cleared, so the cancel function is safe to call late or twice. Nothing runs synchronously - the only side effects are the scheduled callback and, later, its execution or removal.

```text
function cancellable(fn, args, t):
    timer = setTimeout(() => fn(...args), t)
    return function cancelFn():
        clearTimeout(timer)
```

At any moment there is exactly one pending action, the timeout stored in `timer`. `cancelFn` clears exactly that timeout, so `fn` executes iff the timeout has not been cleared before `t` elapses. If `cancelTimeMs > t`, the callback has already run and clearing changes nothing, matching the expected `[{time: t, returned: ...}]`; if `cancelTimeMs <= t`, the callback is removed and nothing runs, matching `[]`. Calling `cancelFn` several times clears the same already-cleared handle, which is harmless.

## Complexity

- **Time:** $O(1)$ to schedule and $O(1)$ to cancel; when the timer fires, $O(\text{len}(args))$ to spread the arguments plus the cost of `fn` itself.
- **Space:** $O(1)$ for the timer handle and the closure (plus whatever `fn` or `args` retain).

## Edge cases

- Cancel before `t`: `fn` never runs.
- Cancel after `t`: `fn` already ran; cancellation cannot undo it.
- `cancelTimeMs == t`: both timers expire together, but the `fn` timer was registered first and generally runs first, so the call is not cancellable in practice.
- Multiple `cancelFn` calls: idempotent, no error.
- `args` always has between 1 and 10 entries by the constraints; the spread handles any length.
- `fn`'s return value is discarded by the harness - only its side effects (the logged entries) matter.
