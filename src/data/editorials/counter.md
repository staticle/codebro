Given an integer `n`, return a `counter` function that returns `n` the first time it is called and one more than the previous returned value on every later call: `n`, `n + 1`, `n + 2`, and so on. The trap is keeping the value in a module-level variable or recomputing from `n` on each call - the state must live in the closure, so two counters created by two calls stay independent.

## Approach

The reference closes over one mutable local:

- `createCounter(n)` declares `let i = n`.
- It returns a function whose body is just `return i++`.
- Post-increment returns the current value and then stores `i + 1`, so the first call yields `n` and leaves `n + 1` behind.

```text
createCounter(n):
    i = n
    return function():
        return i++
```

No array or object is involved: the returned function is the only thing holding `i`, and each invocation of `createCounter` creates a fresh binding. The judge calls the function repeatedly and collects the return values.

Invariant: just before the `k`-th call (0-indexed), `i = n + k`. The call returns that value and leaves `i = n + k + 1`, so the invariant holds for the next call. By induction the results are `n, n + 1, n + 2, ...`, exactly the specification. Negative `n` works because the argument is only used as the starting value.

## Complexity

- **Time:** `O(1)` per call - one read and one increment.
- **Space:** `O(1)` per counter - a single number in the closure.

## Edge cases

- `n = 0`: returns `0, 1, 2, ...`.
- Negative `n` (e.g. `-2`): returns `-2, -1, 0, 1, ...`.
- Zero calls: the function is returned but never invoked; nothing happens.
- Two counters from separate `createCounter` calls never share `i`.
- Values stay exact well beyond the constraints - `2^53` is the JavaScript integer limit.
