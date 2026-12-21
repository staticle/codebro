Simulate `++X`, `X++`, `--X` and `X--` starting from `X = 0` and return the final value. With at most 100 operations this is a warm-up problem, and its one interesting detail is where the sign lives. The naive trap is testing `s[0] == '+'`, which is wrong for `X++` and `X--`; in all four forms the operator is at index 1.

## Approach

Every operation string has length 3 and index 1 holds the operator: `+` for `"++X"` and `"X++"`, `-` for `"--X"` and `"X--"`. So the whole simulation collapses to summing `+1` or `-1` for each string, which is exactly what the reference does in one generator expression: `sum(1 if s[1] == '+' else -1 for s in operations)`.

```text
x = 0
for s in operations:
    if s[1] == '+':
        x += 1
    else:
        x -= 1
return x
```

By induction over the prefix processed: `x` equals the value of `X` after executing those operations. Initially `X = 0`. Each operation changes `X` by exactly one in the direction given by its operator, and index 1 identifies that operator in all four permitted forms - the prefix forms put it first and the postfix forms last, but the middle position is always the sign. The constraints guarantee no other strings appear, so index 1 is always valid, and the final `x` is the requested value. A four-way dispatch on the exact strings is equally correct, just redundant: the sign at index 1 is the only distinction that affects the result.

## Complexity

- **Time:** `O(n)` - one inspection per operation.
- **Space:** `O(1)` - the running total only.

## Edge cases

- All increments: the answer is `n`.
- Mixed operations, like `["X++","++X","--X","X--"]`: increments and decrements cancel to 0.
- Prefix versus postfix of the same sign (`"++X"` and `"X++"`): identical effects.
- All decrements: the answer is `-n`, since `X` starts at 0 and may go negative.
- `n = 1`: the answer is `+1` or `-1` depending on the single operation.
- The two minus forms (`"--X"` and `"X--"`) both read `-` at index 1, so the same branch handles them.
