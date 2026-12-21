`functions` is an array of functions, each returning a promise that may resolve or reject. The task is to return a single promise that resolves - never rejects - with one settlement record per entry: `{ status: "fulfilled", value }` for a resolved promise and `{ status: "rejected", reason }` for a rejected one, in the original array order. The two constraints that shape the solution are that a rejected input is data, not a failure of the aggregate, and that the total wait should be the slowest promise rather than the sum of all of them.

## Approach

The reference (Python) wraps every function in a small async helper:

- `settle(fn)` awaits `fn()` inside a `try` and returns the fulfilled record, or catches the exception and returns the rejected record with `str(error)`.
- `settle_all` runs `asyncio.gather(*(settle(fn) for fn in functions))`.

`gather` starts all the coroutines together and resolves when the slowest one finishes; crucially, it returns results in argument order, not completion order. Because `settle` never raises, `gather` itself never fails, so the returned promise always fulfills. The JavaScript equivalent is to map each function to `Promise.resolve().then(fn).then(...).catch(...)` and pass those wrapped promises to `Promise.all` - `allSettled` is exactly what is being reimplemented.

The API contract: `promiseAllSettled(functions)` returns a promise; each element of `functions` is invoked exactly once; the result array is index-aligned with the input.

```text
settle(fn):
    try:
        value = await fn()
        return { status: "fulfilled", value }
    catch error:
        return { status: "rejected", reason: message(error) }

promiseAllSettled(functions):
    wrapped = [settle(fn) for fn in functions]   // all start together
    return await gather(wrapped)                 // input order preserved
```

The invariant is that `wrapped[i]` always fulfills with the record of `functions[i]`, whatever that promise does, so after `gather` the result has one entry per input in the right position and the aggregate cannot reject. Concurrency comes from `gather` awaiting all wrapped promises at once: the wall-clock time is the maximum individual latency, not the sum.

## Complexity

- **Time:** `O(n)` bookkeeping plus the slowest promise's latency; concurrent, so not the sum.
- **Space:** `O(n)` for the wrapped promises and the result array.

## Edge cases

- All promises fulfill - every record is `fulfilled`.
- All reject - every record is `rejected`, and the aggregate still fulfills.
- Mixed outcomes - one rejection does not cancel the others, and positions are preserved.
- A function that throws synchronously instead of returning a rejected promise - calling it inside the `try` (or inside `.then`) turns the throw into a rejection record.
- A rejection reason that is not an `Error` - `str(error)` in Python, or the raw `reason` in JavaScript.
- Different delays - order comes from the index, not from who finishes first.
- The returned promise never rejects, so callers need no `catch`.
