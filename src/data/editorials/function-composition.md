Given an array of functions `[f0, f1, ..., f_{n-1}]`, each mapping one integer to one integer, return a new function that applies them right to left: for `[f, g, h]` the result is `x => f(g(h(x)))`. An empty array must produce the identity function `x => x`. The array holds up to 1000 functions, and the cost that matters is per call of the returned function, not the one-time `compose`. The naive trap is folding left to right - `reduce` instead of `reduceRight` - which computes `h(g(f(x)))`, a different function whenever the functions do not commute.

## Approach

The reference returns a closure over `functions` that folds the array from the right, with the argument as the seed:

1. `compose(functions)` returns `(x) => functions.reduceRight((acc, fn) => fn(acc), x)`.
2. `reduceRight` visits the last function first and feeds each result into the next function to its left.
3. With an empty array the fold has no elements, so the seed `x` comes back unchanged - the identity falls out for free.

```text
compose(functions):
    return function(x):
        result = x
        for i = length(functions) - 1 down to 0:
            result = functions[i](result)
        return result
```

After processing indices `n-1` down to `i`, `result = f_i(f_{i+1}(...f_{n-1}(x)))`. The base case `i = n` gives `result = x`, the empty composition. Each step applies `f_{i-1}` to a value that is, by induction, the composition of the suffix starting at `i`, producing the composition of the suffix starting at `i-1`. At `i = 0` the whole composition has been applied. For an empty array the loop body never runs and the identity is returned. Order is essential: `[x => x + 1, x => 2 * x]` at 4 gives `2*4 + 1 = 9`, while a left fold would give `2*(4+1) = 10`. Every invocation of the result reuses the captured array but starts from the caller's `x`, so no state leaks between calls.

## Complexity

- **Time:** `O(1)` for `compose` itself; `O(n)` per invocation of the returned function - each of the `n` functions is called exactly once.
- **Space:** `O(1)` extra during a call; `O(n)` retained by the closure for the functions array.

## Edge cases

- `functions = []`: identity, e.g. returns 42 for 42.
- One function: applied once.
- Non-commuting functions: the order is fixed right to left; never reverse it.
- Impure functions: each runs exactly once per invocation.
- 1000 functions: one invocation is 1000 calls, still linear.
- The returned closure can be called many times; each call is independent because the seed is a fresh parameter.
