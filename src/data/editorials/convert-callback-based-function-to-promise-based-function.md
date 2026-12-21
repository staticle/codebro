`promisify(fn)` must wrap a callback-style function into one that returns a promise. The callback is `fn`'s first argument and is called as `callback(data, error)`: the error is the *second* parameter, not the Node-style first one. The returned function receives the remaining arguments, forwards them after the callback, and returns a promise that resolves with `data` when the callback is invoked without a truthy error, and rejects with `error` otherwise. The naive traps are assuming `(err, data)` ordering, forgetting to forward the arguments, and losing a synchronous throw from `fn`.

## Approach

- `promisify` returns a new `async` function whose rest parameter `...args` collects every call argument.
- Inside, construct and return a `new Promise((resolve, reject) => { ... })`.
- The executor calls `fn(callback, ...args)`, where the callback is `(data, error) => error ? reject(error) : resolve(data)`.
- The `async` wrapper adopts the inner promise, so callers always receive a promise even when `fn` calls the callback synchronously.

```text
promisify(fn):
    return async function (...args):
        return new Promise((resolve, reject):
            fn((data, error):
                if error: reject(error)
                else: resolve(data),
                ...args)
        )
```

The API contract: `promisify` does not call `fn`; it returns a function, and every invocation creates a fresh promise and a fresh callback, so calls are independent. `fn` is invoked exactly once per call with one callback followed by the given arguments. A promise settles once, so if the callback is invoked again the later calls are ignored - the first report wins. Checking `error` before `data` means a callback carrying both rejects, and a falsy error (`undefined`, `null`, `0`, the empty string) counts as success. Because the executor runs synchronously, any exception `fn` throws is converted into a rejection automatically; if the callback is never called, the promise stays pending forever, which is the correct translation of a callback that never fires.

## Complexity

- **Time:** $O(\text{args.length})$ per call to copy and forward the arguments, plus whatever `fn` itself does.
- **Space:** $O(\text{args.length})$ for the argument list and the callback closure, plus the promise's constant overhead.

## Edge cases

- Callback called with an error and a value: rejects, because `error` is checked first.
- Callback called twice: the first settlement wins.
- `fn` throws synchronously: the promise rejects.
- `fn` calls the callback asynchronously: resolves normally when it fires.
- Falsy error such as `""` or `0`: treated as success and resolves `data`.
- Truthy non-`Error` error (a string, as in the examples): rejected with that exact value.
- `fn` never invokes the callback: the promise remains pending.
