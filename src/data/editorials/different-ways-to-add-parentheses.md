Given a string of numbers and the operators `+`, `-`, `*`, return every value obtainable by fully parenthesizing the expression. Duplicates are kept and the order of the result does not matter. The expression is at most 20 characters long, so the number of groupings grows exponentially; the naive trap is to enumerate parenthesizations explicitly, or to recompute the same substring for every path that reaches it, even though different groupings share almost all of their subexpressions.

## Approach

Split the problem at the top-level operator. Any fully parenthesized expression has one outermost operation, which splits the string into a left part and a right part. Both parts are themselves fully parenthesized expressions, so we can solve them recursively and combine every left result with every right result.

Memoize on the substring. `dfs(exp)` returns all values of `exp`:

```text
memo = {}
dfs(exp):
    if exp in memo:
        return memo[exp]
    if exp is all digits:
        return [int(exp)]
    ans = []
    for i, ch in enumerate(exp):
        if ch is one of "+-*":
            left = dfs(exp[0:i])
            right = dfs(exp[i+1:])
            for a in left:
                for b in right:
                    ans.append(apply(ch, a, b))
    memo[exp] = ans
    return ans
return dfs(expression)
```

Subtraction is not commutative, so the left operand must stay on the left. The C# reference fills the same recurrence bottom-up by interval length; the memoized top-down version expresses it more directly.

By induction on the number of operators: with none, the expression is a single number and there is exactly one value. With `k >= 1`, every full parenthesization has a unique outermost operator, splitting it into two smaller parenthesized expressions. The recursion tries every operator as that split and every value of each side, so every parenthesization is represented. Conversely, each combination of a left value, an operator and a right value corresponds to a valid parenthesization. Memoization changes only how often a substring is solved, not the set of values produced. Equal values from different trees are deliberately not deduplicated, matching the multiset in the expected output.

## Complexity

Let `L` be the expression length and `R` the largest number of results for one substring (capped at `10^4` by the constraints). There are `O(L^2)` substrings, each solved once. Solving one tries `O(L)` splits, each crossing at most `R * R` result pairs, giving `O(L^3 R^2)` worst-case time and `O(L^2 R)` space for the memoized lists. The output itself can be exponential in the number of operators, which is why the problem bounds it.

## Edge cases

- A single number with no operator returns a one-element list.
- One operator returns exactly one value.
- Duplicate results are intentional - `2*3-4*5` contains `-10` twice.
- Multi-digit numbers must be parsed as a whole, not digit by digit.
- Zero and negative intermediate values are ordinary results.
- The memo key is the exact substring, so `1+1` in different positions is shared correctly.
