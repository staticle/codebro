Four cards, each a value from 1 to 9, must be combined - each used exactly once - with `+`, `-`, `*`, `/` and parentheses to reach 24. Division is real, not integer; concatenation and unary minus are forbidden. The input is always four cards, so exhaustive search is the intended solution. The trap is doing it sloppily: integer division loses expressions such as `8 / (3 - 8/3)`, considering each unordered pair only misses `a - b` versus `b - a`, and comparing floating-point results to 24 exactly fails on rounding error.

## Approach

Treat the hand as a list of floating-point values and search over the order of operations:

- If one value remains, the hand succeeds exactly when it is within `1e-6` of 24.
- Otherwise pick an ordered pair of distinct positions `(i, j)`, remove both values, and for each operator recurse on the remaining list plus `nums[i] op nums[j]`; skip division when `nums[j] == 0`.
- Return true as soon as any branch succeeds.

Ordered pairs matter because subtraction and division are not commutative. Trying both orders is also what makes parentheses implicit: every expression is a binary tree, and its root joins two subexpressions whose leaves partition the cards.

```text
dfs(nums):
    if len(nums) == 1:
        return abs(nums[0] - 24) < 1e-6
    for each ordered pair (i, j), i != j:
        rest = nums without positions i and j
        for op in {+, -, *, /}:
            if op == / and nums[j] == 0: continue
            if dfs(rest + [nums[i] op nums[j]]): return true
    return false

return dfs(cards as floats)
```

Correctness is by induction on the number of remaining values. A true return carries a witness expression: the recursive expression for `rest + [nums[i] op nums[j]]` uses each card once, and substituting `nums[i] op nums[j]` keeps its value. Conversely, any valid expression has a root operation joining two subexpressions whose leaves partition the cards; the loop tries that ordered pair and that operator, and the induction hypothesis finishes the argument. The tolerance is safe because with four small integers every reachable value is a rational with a small denominator, so anything that is not 24 is far more than `1e-6` away.

## Complexity

- **Time:** `O(1)` for the fixed four-card input - at most `12 * 4` branches at the top, then `6 * 4`, then `2 * 4`, about 9,000 leaves. For `n` cards it is exponential, roughly `O(n! * 4^(n-1))`.
- **Space:** `O(n)` recursion depth and temporary lists; `O(1)` here since `n = 4`.

## Edge cases

- Duplicate cards such as `[1,1,1,1]`: positions are distinct even when values are equal, so every pairing is tried.
- Division by zero is skipped rather than producing infinity.
- `[4,1,8,7]` is true: `(8-4) * (7-1)`.
- `[1,2,1,2]` is false.
- `[3,3,8,8]` is true only through `8 / (3 - 8/3)`, which needs real division.
- Negative intermediate values are fine.
