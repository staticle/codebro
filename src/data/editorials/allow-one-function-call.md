This is a JavaScript closure problem rather than an algorithm: `once(fn)` must return a wrapper that forwards its arguments to `fn` the first time it is called and returns `fn`'s result, then never invokes `fn` again - every later call returns `undefined`, with no error. The constraint that matters is the API contract: arbitrary arity (the examples pass three arguments), the first result propagated unchanged, and silence afterwards. The naive traps are forgetting to forward the arguments, checking a counter *after* invoking `fn` (so a race or reentrancy calls it twice), keeping a mutable counter on the returned function where callers can tamper with it, or using `arguments` inside an arrow function, which does not bind it.

## Approach

Keep a boolean `called` in the closure and return a rest-parameter function:

```text
function once(fn):
    called = false
    return function wrapper(...args):
        if called is false:
            called = true
            return fn(...args)
        return undefined
```

The flag flips *before* `fn` runs. That ordering matters: the wrapper counts as used as soon as it is entered, so even a nested or throwing invocation cannot cause a second call. `...args` collects any number of arguments into an array and the call-site spread `fn(...args)` passes them positionally, preserving arity and order. The implicit return after the `if` is `undefined`, which is exactly the required value for later calls. No state is stored on the wrapper itself, so callers cannot reset it.

The invariant is: after `k` wrapper calls, `called` is true iff `k >= 1`, `fn` has been invoked exactly `min(k, 1)` times, and the k-th return value is `fn`'s result when `k == 1` and `undefined` otherwise. It holds initially (zero calls, flag false) and each call preserves it: the first enters the branch, sets the flag, and returns `fn(...args)`; every later call skips the branch and returns `undefined` without touching `fn`. Hence at most one invocation ever happens, and the first call's result is passed through untouched.

## Complexity

- **Time:** $O(1)$ bookkeeping per call; the first call additionally costs whatever `fn` costs, $O(\text{len}(args))$ to spread.
- **Space:** $O(1)$ for the flag and closure (plus whatever `fn` or the arguments retain).

## Edge cases

- `fn` legitimately returns `undefined` on the first call: still only one invocation; the flag is internal, not inferred from the result.
- Zero-argument `fn`: `...args` is empty and the spread passes nothing.
- Many calls: only the first reaches `fn`; the rest return `undefined`.
- `fn` throws: the reference has already set `called = true`, so retries return `undefined` rather than invoking it again.
- Side effects in `fn` run exactly once, which is the point of the wrapper.
- The wrapper invokes `fn` as a plain function, so any `this` the original method needed would not be forwarded by this reference implementation.
