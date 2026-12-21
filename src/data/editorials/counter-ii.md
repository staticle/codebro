This is a JavaScript closure problem rather than an algorithm: `createCounter(init)` returns an object with three methods - `increment()`, `decrement()` and `reset()` - that must all operate on the same counter value. The contract is precise about return values: each method returns the value *after* its change, so `increment` returns `init + 1` on the first call, `reset` returns `init`, and so on. The naive traps are storing the current value in the returned object and losing the original `init`, implementing `reset` by walking the value back to `init` (wrong if `increment` and `decrement` were mixed), and using postfix `val++`/`val--`, which returns the old value instead of the new one.

## Approach

Declare `let val = init` in the body of `createCounter` and return an object literal whose methods close over that single binding:

- `increment() { return ++val; }` - pre-increment updates first, then returns the updated value.
- `decrement() { return --val; }` - same for the other direction.
- `reset() { return (val = init); }` - the assignment expression evaluates to the assigned value, so `init` is returned while `val` is restored.

```text
function createCounter(init):
    val = init
    return object:
        increment():
            val = val + 1
            return val
        decrement():
            val = val - 1
            return val
        reset():
            val = init
            return val
```

All three methods share the same environment record, so there is exactly one `val` per counter object - not one copy per method. `init` is captured read-only by the closure and never mutated, which is what makes `reset` idempotent. Each call to `createCounter` creates a fresh environment, so two counters from two calls are completely independent.

The invariant is that after every method returns, `val` equals the counter's current value, and the returned value is that same current value. It holds initially (`val = init`) and each method preserves it: `increment` sets `val` to the previous value plus one and returns it, `decrement` to the previous value minus one, and `reset` to `init`. By induction over the call sequence, the i-th output equals the state after applying the first i calls to `init` - exactly what the examples show, e.g. `createCounter(0)` with `increment, increment, decrement, reset, reset` yields `1, 2, 1, 0, 0`.

## Complexity

- **Time:** $O(1)$ per method call - one arithmetic operation or assignment.
- **Space:** $O(1)$ per counter: one number plus the closure environment shared by the three methods.

## Edge cases

- Negative `init`: `reset` restores the negative value; nothing assumes non-negativity.
- Empty `calls`: the harness makes no calls and expects `[]`.
- Repeated `reset`: returns `init` every time; the assignment is idempotent.
- Interleaved `increment`/`decrement`: the shared binding keeps a single running value.
- Separate counters: each `createCounter` call has its own `val`, so two counters never share state.
- Prefix vs postfix: `val++` would return the pre-change value and fail the expected outputs; the reference uses `++val`/`--val`.
