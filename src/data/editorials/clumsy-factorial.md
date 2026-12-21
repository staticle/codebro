The clumsy factorial replaces `*`, `/`, `+`, `-` cyclically on `n, n-1, ..., 1`, but still obeys ordinary precedence: all `*` and `/` bind before `+` and `-`, and each run is evaluated left to right. Division is floor division. With `n` up to `10^4` the value itself stays small; the naive trap is evaluating the expression strictly left to right - which is wrong - or using floating-point division, which loses precision for large products.

## Approach

Use a stack to hold the terms of the expression that are not yet combined:

1. Push `n`.
2. For `x = n-1` down to `1`, keep `k` cycling `0, 1, 2, 3` for `*`, `/`, `+`, `-`.
3. On `*`: replace the top with `top * x`.
4. On `/`: replace the top with `top / x` (integer division).
5. On `+`: push `x`.
6. On `-`: push `-x`.
7. Sum the stack.

The stack is exactly the deferred sum: a `*` or `/` always applies to the top entry, which is the current multiplicative term, while `+` and `-` start a new term. That reproduces the precedence rules without parsing.

```text
clumsy(n):
    stk = [n]
    k = 0
    for x = n-1 down to 1:
        if k == 0: stk.top *= x
        elif k == 1: stk.top /= x
        elif k == 2: stk.push(x)
        else: stk.push(-x)
        k = (k + 1) % 4
    return sum(stk)
```

Division detail: at a division step the top is a product of positive integers and `x > 0`, so truncating division and floor division agree - which is why the reference can use the language's integer `/`.

Correctness: after processing `x`, the stack contains the running terms of the prefix `n ... x`, where every `*`/`/` has been folded into the top term and every `+`/`-` is its own entry (negated for `-`). This is an invariant by induction over the four operations, and it is precisely the standard evaluation of an expression with two precedence levels. Summing the entries at the end gives the expression's value.

## Complexity

- **Time:** `O(n)` - one constant-time operation per integer.
- **Space:** `O(n)` - the stack holds up to about `n/4` terms, so linear in the worst case.

## Edge cases

- `n = 1`: the loop does not run; answer `1`.
- `n = 2`: `2 * 1 = 2`.
- `n = 3`: `3 * 2 / 1 = 6`.
- `n = 4`: `4 * 3 / 2 + 1 = 7`.
- Non-exact divisions: `n = 10` folds `10 * 9 / 8` to `90 / 8 = 11`.
- No division by zero: `x` stops at `1`, and the divisor is always `x >= 1`.
