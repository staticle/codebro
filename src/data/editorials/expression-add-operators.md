Given a digit string `num` of length at most 10 and a target, insert `+`, `-` or `*` between digits (keeping their order) and return every expression that evaluates to the target. Two details drive the problem: operands may be multi-digit but must not have leading zeros, and multiplication binds tighter than addition. The naive trap is generating operator placements, building strings, and re-evaluating each one - correct but wasteful, and easy to get wrong on precedence. A second trap is forgetting the leading-zero rule: `"1*05"` is not a legal expression even though it parses.

## Approach

Depth-first search over the position `u` where the next operand starts, carrying `prev` (the value of the last operand), `curr` (the running total of the expression so far) and `path` (the expression text). For every end `i` from `u` to the last index:

- If `i != u` and `num[u] == '0'`, stop extending: any longer operand would have a leading zero.
- Take `next = int(num[u..i])`.
- If `u == 0`, this is the first operand: recurse with `(i+1, next, next, str(next))`.
- Otherwise recurse three ways: `+` gives `(i+1, next, curr + next)`, `-` gives `(i+1, -next, curr - next)`, and `*` gives `(i+1, prev * next, curr - prev + prev * next)`.

When `u` reaches the end, append `path` to the answer if `curr == target`.

```text
dfs(u, prev, curr, path):
    if u == len(num):
        if curr == target: ans.append(path)
        return
    for i = u to len(num) - 1:
        if i != u and num[u] == '0': break
        next = int(num[u..i+1])
        if u == 0:
            dfs(i + 1, next, next, str(next))
        else:
            dfs(i + 1, next, curr + next, path + "+" + str(next))
            dfs(i + 1, -next, curr - next, path + "-" + str(next))
            dfs(i + 1, prev * next, curr - prev + prev * next, path + "*" + str(next))
```

The multiplication case repairs precedence: `curr` already includes `prev`, so replacing `prev` by `prev * next` means subtracting the old contribution and adding the new one.

Each expression corresponds to one split of `num` into operands and one operator choice between them, and the recursion enumerates exactly those, so nothing is missed or duplicated. The leading-zero guard matches the rule precisely: a zero is accepted only as the whole operand. By induction on the recursion, `curr` equals the value of `path` and `prev` equals its last operand, so the leaf test is exact.

## Complexity

- **Time:** `O(3^(n-1) * n)` in the worst case - up to `n` split points with 3 operator choices each, and `O(n)` work per expression.
- **Space:** `O(n)` recursion depth, plus the output expressions themselves.

## Edge cases

- `num` of length 1: a single operand, returned only if it equals the target.
- Negative target: subtraction chains can reach it.
- `"105"`: `"1*05"` and `"10*5"`-style splits with leading zeros are excluded; `"10+5"` remains.
- Chained multiplication: `prev` tracks only the last factor, which is why `1+2*3` evaluates to 7.
- Intermediate values can exceed 32 bits, since 10 digits can be about 10^10; Python integers handle them.
- No valid expression: returns an empty list.
