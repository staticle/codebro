`promiseAll(functions)` must return a new promise that settles after an array of zero-argument functions - each returning a promise - have run **in parallel**. It resolves with an array of results in the original order once all of them resolve, and rejects with the reason of the first rejection. The built-in `Promise.all` is off limits, so the executor logic has to be written by hand. The trap is awaiting each function in turn: that serializes the work and makes the total time the sum of the durations instead of the maximum.

## Approach

Return `new Promise((resolve, reject) => { ... })`. The executor closure runs synchronously and does the bookkeeping:

- Allocate `answers = new Array(functions.length)` and a counter `settled = 0`.
- For each `(f, i)`, call `f()` exactly once and immediately attach handlers: on success store `answers[i] = value` and increment `settled`, resolving `answers` once `settled == functions.length`; on failure call `reject(reason)`.
- Because every function is invoked before any handler can run, all the asynchronous work is in flight at once.

The reference solution for this judge expresses the same loop directly: it walks `functions` in order, invokes each one, and writes the outcome at `answers[index]`, returning that array - which is exactly what the promise resolves to. In the full promise formulation the array is passed to `resolve`.

```text
promiseAll(functions):
    return new Promise((resolve, reject)):
        answers = array of length functions.length
        settled = 0
        for i in 0..functions.length-1:
            functions[i]().then(
                value =>:
                    answers[i] = value
                    settled += 1
                    if settled == functions.length: resolve(answers)
                reason => reject(reason)
            )
```

Invariant: at any moment `answers[i]` holds the settled value of the `i`-th function if it has resolved, and `settled` counts the resolved entries; each index is written only by its own handler, so ordering is independent of completion order. Resolution happens exactly when the count reaches the length, at which point every entry is filled. The first rejection wins because a promise settles at most once: after `reject` runs, later calls are ignored. Parallelism comes from invoking all functions before any handler can run.

## Complexity

- **Time:** `O(k)` to launch and collect, `k <= 10`; wall-clock latency is the maximum function duration, not the sum.
- **Space:** `O(k)` for the results array.

## Edge cases

- A single function: resolves with a one-element array.
- An empty array (not in the constraints): resolves with `[]` immediately.
- Early rejection: the outer promise rejects at once while the other functions keep running; their late results are discarded.
- A function that throws synchronously: the throw inside the executor rejects the outer promise automatically.
- Results are placed by index, so a fast function resolving before a slow earlier one does not shift positions.
- Functions must be invoked exactly once; chaining them inside handlers would serialize the work.
