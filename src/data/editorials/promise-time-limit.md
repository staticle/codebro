Given an async function `fn` and a limit `t` in milliseconds, return a wrapper that either resolves with `fn`'s result or rejects with the exact string `"Time Limit Exceeded"` if `fn` has not settled by then. `t` is at most 1000 ms and `fn` always returns a promise. The naive trap is polling or measuring elapsed time after the fact; the platform already has a primitive that selects the first settled promise.

## Approach

Race the work against a timer promise:

1. The wrapper calls `fn(...args)` immediately, so the clock starts when the wrapper is invoked.
2. In parallel, create a promise that rejects with `'Time Limit Exceeded'` from a `setTimeout(t)`.
3. Return `Promise.race([...])`, which adopts the resolution or rejection of whichever settles first.

A synchronous `throw` works too: the `async` wrapper turns it into a rejection, and `Promise.race` forwards it - at time 0 the timer never wins.

```text
timeLimit(fn, t):
    return async function(...args):
        work = fn(...args)
        timer = new Promise((_, reject) =>
            setTimeout(() => reject("Time Limit Exceeded"), t))
        return Promise.race([work, timer])
```

`Promise.race` settles exactly when the earliest of its inputs settles, with the same value or reason. Case 1: `fn` settles before the timer - the wrapper resolves with its value, or rejects with its own error if it rejected. Case 2: the timer fires first - the wrapper rejects with the required string. The spec's two rules are exactly these cases, so the wrapper is exact. Note that the timer is not cancelled when `fn` wins: it fires later, but `race` has already settled and has attached handlers, so its rejection is ignored rather than reported as unhandled.

## Complexity

- **Time:** `O(1)` to set up; the total is bounded by `min(fn's duration, t)`, plus the timer left running in the background.
- **Space:** `O(1)` - one work promise and one timer promise.

## Edge cases

- `fn` rejects quickly: its own error propagates, not the timeout message (e.g. `throw "Error"` at t = 0).
- `fn` settles right around `t`: the boundary is racy by nature; whichever settles first wins.
- `t = 0` with an already-resolved `fn`: promise callbacks are microtasks while `setTimeout` is a macrotask, so the work can still win - the limit is not a strict guarantee at the boundary.
- Arguments are forwarded with rest and spread, including zero arguments.
- The rejection value is the exact string, not an `Error` object.
- Not clearing the timer keeps the process alive up to `t` after a fast result; storing the handle and clearing it is a harmless improvement.
