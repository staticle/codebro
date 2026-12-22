Compute `1 + 2 + ... + n` while the source is forbidden from using multiplication, division, `for`, `while`, `if`/`else`, `switch`/`case` or a ternary. `n` is at most `10^4`. The naive traps are the closed formula `n * (n + 1) / 2` (it uses multiplication and division) and writing the base case as an `if` (also banned).

## Approach

The mathematical definition is already recursive: `sum(n) = n + sum(n - 1)` with `sum(0) = 0`. What is missing is a way to stop without a conditional, and boolean short-circuit evaluation provides it: the right operand of `and`/`&&` is evaluated only when the left one is true. In the Python reference:

```text
sum(n):
    return n and (n + sum(n - 1))
```

At `n = 0` the left operand is falsy, so the recursive call is never evaluated and the expression yields 0. For `n > 0` it yields `n + sum(n - 1)`. The C++ reference uses the same idea as a statement, `n && (n += sumNums(n - 1));`, where the assignment is simply not executed at 0, and the Java reference stores the result of `n > 0 && (s += sumNums(n - 1)) > 0` in a boolean to keep the expression legal.

The invariant is `sum(n) = n(n + 1)/2`: it holds for `n = 0`, and if it holds for `n - 1` then `n + (n-1)n/2 = n(n+1)/2`. The short-circuit rule guarantees the recursion reaches exactly the base case and no deeper, so the induction is well founded.

## Complexity

- **Time:** `O(n)` - one addition per call.
- **Space:** `O(n)` - recursion depth `n`.

## Edge cases

- `n = 1`: returns `1 + sum(0) = 1`.
- `n = 0` is outside the constraints, but the recurrence returns 0 naturally.
- `n = 10^4`: recursion is `10^4` frames deep; runtimes with a smaller default recursion limit must raise it.
- Languages where `&&` yields a boolean instead of the operand value need the Java-style formulation that keeps the sum in a separate variable.
