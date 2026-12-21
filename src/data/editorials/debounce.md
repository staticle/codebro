Given `fn` and a delay `t` in milliseconds, return a debounced function: every call pushes execution back by `t` ms, and `fn` runs only after `t` ms pass without another call, using the arguments of the last call. The trap is invoking `fn` immediately (a leading edge) or forgetting to cancel the pending timer, so a superseded call still fires.

## Approach

The reference keeps a single timer handle in the closure:

- `timeout` starts as `undefined`.
- The returned function clears the previous timer if one exists, then schedules a new `setTimeout` for `t` ms.
- The timer callback calls `fn.apply(this, args)`, forwarding the receiver and the arguments captured by that call.

```text
debounce(fn, t):
    timeout = undefined
    return function(...args):
        if timeout != undefined:
            clearTimeout(timeout)
        timeout = setTimeout(() => fn.apply(this, args), t)
```

`clearTimeout` on the previous handle guarantees at most one timer is alive, and it always belongs to the most recent call. The arrow function keeps the `this` of the returned function - the caller's receiver - and closes over that call's `args`.

Invariant: after any call, exactly one pending timer exists, carrying that call's arguments and due `t` ms later; every earlier timer was cancelled first. Therefore `fn` executes exactly when a call is followed by `t` ms of silence, receiving the final call's arguments - the definition of trailing-edge debounce. Calls spaced more than `t` apart each execute; calls inside the window collapse into the last one. The wrapper itself returns `undefined`; the problem records executions, not return values.

## Complexity

- **Time:** `O(1)` per call for cancellation and scheduling; `fn` runs only on the trailing call.
- **Space:** `O(1)` - one timer handle (the pending timer itself lives in the event loop).

## Edge cases

- `t = 0`: still asynchronous - the callback runs on the next timer turn, not synchronously.
- Calls at `50` and `75` with `t = 50`: the first is cancelled, the second runs at `125`.
- Calls farther apart than `t`: each executes, as in the `t = 20` example.
- Different arguments: only the last call's arguments reach `fn`.
- `this` matters when `fn` is a method: it is forwarded by `apply`.
- No further calls: the last timer still fires; nothing needs cleanup.
