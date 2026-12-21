Given `x` and a `target`, write an expression made of `x`'s joined by `+`, `-`, `*` and `/` - no parentheses, usual precedence, no unary minus - and minimize the number of operators. `target` can be `2 * 10^8`, so searching over expressions is hopeless. The naive trap is to write the target greedily in base `x` using only multiplication and addition: subtraction is sometimes cheaper, for instance when the target sits just below a power of `x`.

## Approach

Define `dfs(v)` as the minimum number of operators to build the value `v` from `x`'s, memoized on `v` (the Python reference uses `@cache`, the C++ one an `unordered_map`).

Base case, `v <= x`: return `min(2v - 1, 2(x - v))`. The first form builds `v` copies of `1 = x / x`, summed: `2v - 1` operators. The second builds `x` minus `x - v` copies of `1`: `2(x - v)` operators. No larger power helps: it would overshoot by more than the value.

Otherwise find the smallest exponent `k >= 2` with `x^k >= v`. Then `v` lies between `x^(k-1)` and `x^k`, and there are two ways to anchor the expression on one of those powers:

- Round down: build `x^(k-1)` with `k - 2` multiplications, add the remainder with one `+`, then solve the remainder: `k - 1 + dfs(v - x^(k-1))`.
- Round up, only when the overshoot is smaller than `v` (`x^k - v < v`): build `x^k` with `k - 1` multiplications, subtract the excess with one `-`: `k + dfs(x^k - v)`.

The up branch is pruned when the excess is at least `v`: recursing on it cannot beat the down branch.

```text
dfs(v):
    if x >= v:
        return min(v * 2 - 1, 2 * (x - v))
    k = 2
    while x^k < v:
        k += 1
    best = k - 1 + dfs(v - x^(k-1))
    if x^k - v < v:
        best = min(best, k + dfs(x^k - v))
    return best

return dfs(target)
```

The recursion is correct by induction on `v`. In the base case the only sensible shapes for a value no larger than a single `x` are sums of `1`s or `x` minus `1`s. For larger `v`, the leading power of any sensible expression is the one just below or just above `v`; the first costs `k - 1` operators for the power and the join, the second costs `k`. The remainder is strictly smaller than `v` in both branches, so the induction hypothesis applies, and taking the minimum over the two covers every optimal expression.

## Complexity

- **Time:** `O(log_x(target)^2)` memoized states in the worst case - each state recurses on a smaller value and the exponent search is logarithmic - which is tiny for `target <= 2 * 10^8`.
- **Space:** `O(log_x(target))` for the memo table and the recursion depth.

## Edge cases

- `target < x`: base case directly, e.g. `x = 100, target = 3` gives 5 (`100/100 + 100/100 + 100/100`).
- `target == x`: `min(2x - 1, 0) = 0` - just use `x`.
- `target` exactly a power of `x`: the up branch recurses on `0`, and the base case returns `2 * 0 - 1 = -1`, which cancels the unneeded subtraction operator; `x = 100, target = 10^8` returns 3.
- `target = 1`: `x / x`, one operator.
- `x = 2`: the deepest recursion, about 28 levels for the maximum target, all memoized.
- Division only ever appears as `x / x = 1`; the reference never needs a more general quotient.
