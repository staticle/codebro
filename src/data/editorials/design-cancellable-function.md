A generator yields promises and expects their outcomes back. `cancellable` must return a cancel function and a promise: resolved values are fed in with `next`, rejections with `throw`, and calling `cancel` must throw the string `"Cancelled"` into the generator. If the generator catches it, execution continues from the next yield or return; otherwise the outer promise rejects and no further code runs. The naive shortcut is calling `generator.return()` on cancel - that skips a `catch ("Cancelled")` block entirely and quietly resolves instead - or rejecting only the outer promise while the generator keeps running and producing side effects.

## Approach

Create one shared cancel promise that rejects with the string `"Cancelled"`; `cancel` is simply the function that rejects it. Attach a no-op `catch` so that rejection is never reported as unhandled. Then drive the generator in an async loop: race each yielded promise against the cancel promise, and route the outcome back into the generator - `next(value)` when the race resolves, `throw(error)` when it rejects. The async function's return value is the generator's return value, and its rejection is the generator's uncaught error.

```text
cancel = noop
cancelPromise = new Promise((resolve, reject):
    cancel = () => reject("Cancelled")
)
cancelPromise.catch(noop)

promise = (async:
    next = generator.next()
    while not next.done:
        try:
            value = await Promise.race([next.value, cancelPromise])
            next = generator.next(value)
        catch e:
            next = generator.throw(e)
    return next.value
)()

return [cancel, promise]
```

The invariant is that at the top of each iteration `next` is the generator's pending yield or return, and every previously yielded promise has delivered exactly one outcome into the generator. `Promise.race` produces the yielded value, the yielded rejection, or `"Cancelled"`, whichever comes first; the `try`/`catch` sends it to `next` or `throw`, exactly mirroring how `yield` behaves in synchronous code. A generator that catches the error returns a new `next`, so the loop continues; one that does not rethrows, escaping the async function and rejecting its promise. Once the generator is done no race is pending, so a later `cancel` only rejects the already-caught cancel promise.

## Complexity

- **Time / space:** `O(1)` bookkeeping per yielded promise, with one pending race at a time.
- The yielded promise itself may keep running after cancellation, but its result is no longer consumed.

## Edge cases

- A generator that returns immediately: the promise resolves with its return value, and cancelling afterwards does nothing.
- `cancel` while awaiting a slow promise: the race rejects with `"Cancelled"` - the string, not an `Error` object.
- The generator catches `"Cancelled"` and returns: the outer promise resolves with that value.
- A yielded promise rejects: the rejection is thrown into the generator, not propagated directly.
- `cancel` between yields: the cancel promise is already rejected, so the next race rejects immediately.
- Calling `cancel` twice: the second rejection is inert, swallowed by the no-op `catch`.
