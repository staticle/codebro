This is a JavaScript closure problem rather than an algorithm: `throttle(fn, t)` returns a function that runs `fn` at most once per `t` milliseconds, dropping nothing entirely - calls made during the cooldown are coalesced, and the *latest* arguments are replayed when the window ends. The contract from the examples is precise: the first call runs immediately and opens a window; calls inside the window only overwrite stored arguments; at the end of the window, if anything was stored, `fn` runs with them and opens a *new* window. The naive traps are keeping the first arguments instead of the latest, invoking the trailing call immediately instead of at expiry, scheduling one timer per call so windows overlap, and forgetting that the trailing call itself starts a fresh cooldown.

## Approach

Two closure variables carry all the state: a boolean `pending` and `nextArgs`. The returned wrapper first stores its arguments in `nextArgs`. If no window is active, it invokes `fn` immediately, marks `pending`, clears `nextArgs` (they have just been consumed), and schedules a timer for `t` milliseconds. When the timer fires it clears `pending` and, if arguments were stored in the meantime, calls the wrapper with them - the wrapper is no longer pending at that instant, so this is an immediate invocation that starts the next window.

```text
function throttle(fn, t):
    pending = false
    nextArgs = undefined
    function wrapper(...args):
        nextArgs = args
        if not pending:
            fn(...args)
            pending = true
            nextArgs = undefined
            setTimeout(() =>
                pending = false
                if nextArgs is defined:
                    wrapper(...nextArgs)
            , t)
    return wrapper
```

The invariant is that at most one timer is live, `pending` is true exactly between an invocation and its timer firing, and `nextArgs` holds the most recent arguments received since the last invocation (or `undefined` if none). A call while pending only overwrites `nextArgs`, so at expiry the latest call wins - exactly the "overwrite currently stored arguments" rule. The expiry invocation goes through the wrapper, so it is immediate and opens a new window, matching "it should also create another delay period". Consequently consecutive invocations are at least `t` apart, and every call is either invoked at once or represented by a later call within its window.

## Complexity

- **Time:** $O(1)$ per call plus the cost of `fn` when it runs.
- **Space:** $O(1)$ per throttled function - a flag, the stored arguments, and one timer handle - plus whatever `fn` or the arguments retain.

## Edge cases

- A single call: invoked immediately, no trailing call.
- `t = 0`: the window is empty; a call scheduled in the same tick may still be coalesced depending on timer ordering, and the trailing call runs with the latest arguments.
- Calls exactly at the boundary: whether the timer or the call runs first is event-loop dependent; the harness avoids relying on exact ties.
- Several calls in one window: only the last set of arguments is replayed.
- Empty argument list: `[]` is truthy, so a stored zero-argument call still triggers the trailing invocation.
- `fn`'s return value is ignored by the harness; only its logged calls matter.
- Separate throttled functions have independent state - the closure is per call to `throttle`.
