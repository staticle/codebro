We must list every string of `n` opening and `n` closing parentheses that is well-formed. Enumerating all `2^(2n)` strings and filtering is wasteful: most of them are invalid long before the end. The better idea is to only ever build prefixes that can still become valid.

Two rules characterise a well-formed string:

1. At no point does the prefix contain more `)` than `(`.
2. It contains exactly `n` of each at the end.

Equivalently, when extending a prefix, you may add `(` while `open < n`, and you may add `)` while `close < open`. Anything else is already doomed.

## Approach

Backtrack with counters `open` and `close`:

- If the current string has length `2n`, record it - it must be valid, because the two rules held throughout.
- Otherwise try `(` when `open < n`, and `)` when `close < open`.

The two guards are the pruning. Without them the search visits all `2^(2n)` strings; with them it visits exactly the valid prefixes, and each complete string is produced once.

Why no duplicates? A result is determined by the sequence of choices made along the path, and different choice sequences produce different strings at the first differing position.

```text
output = []
build(current, open, close):
    if len(current) == 2 * n:
        output.append(current)
        return
    if open < n:
        build(current + "(", open + 1, close)
    if close < open:
        build(current + ")", open, close + 1)
build("", 0, 0)
return output
```

An iterative alternative is to group by prefix length, keeping only the valid prefixes; the recursion is the same process with the stack made explicit.

- **Soundness:** every recorded string respects both rules, and those two rules are exactly the characterisation of well-formed parentheses.
- **Completeness:** take any well-formed string. Reading it left to right, each `(` occurs while open count is below `n`, and each `)` occurs while closes are below opens. So the backtracking can follow its characters exactly, and the string is recorded.

## Complexity

- **Time:** `O(C_n * n)`, where `C_n` is the `n`-th Catalan number - the number of well-formed strings - times the cost of copying each string.
- **Space:** `O(n)` recursion depth, plus the output.

For `n = 8`, `C_8 = 1430`, so the search is tiny.

## Edge cases

- `n = 1`: only `"()"`.
- `n = 0`: the empty string is the single well-formed combination (the constraints start at 1, but the recursion handles it).
- Ordering is unspecified; the pseudocode above yields the usual open-first order.
