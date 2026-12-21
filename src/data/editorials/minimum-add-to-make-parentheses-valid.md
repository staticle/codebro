Given a string of `'('` and `')'`, we may insert a parenthesis anywhere and must reach a balanced string with the minimum number of insertions. The length is at most 1000, so a linear scan is plenty.

The naive trap is comparing totals: `")("` has as many closing as opening parentheses, yet it needs two insertions, not zero. Checking only the final balance also misses a closing parenthesis that appears before any opening one. The mismatch is positional, so the scan has to remember what could not be matched.

## Approach

The reference keeps a stack of characters that are still unmatched:

- On `')'` whose stack top is `'('`, the pair matches: pop.
- Otherwise push the character.

At the end the stack holds exactly the characters that could not be paired - some `')'` followed by some `'('` - and its size is the minimum number of insertions. Equivalently, one can track a running balance, count `')'` seen at balance zero, and add the leftover balance at the end; the stack does both in one structure.

```text
stk = []
for c in s:
    if c == ')' and stk is not empty and stk.top == '(':
        stk.pop()
    else:
        stk.push(c)
return len(stk)
```

After each prefix, the stack contains precisely the unmatched characters of that prefix: a `')'` is popped only against an earlier unmatched `'('`, and anything without a partner is pushed. Matching a `')'` with the most recent unmatched `'('` is safe by an exchange argument: any valid pairing must pair it with some earlier `'('`, and using the latest leaves the earlier ones available for other closers. At the end, every unmatched `')'` needs an inserted `'('` before it and every unmatched `'('` needs an inserted `')'` after it, so `len(stk)` insertions suffice. They are also necessary: each unmatched character has no partner in the original string, and one insertion can repair at most one such character. Hence the count is minimal.

## Complexity

- **Time:** $O(n)$ - each character is pushed and popped at most once.
- **Space:** $O(n)$ for the stack; $O(1)$ with the balance variant.

## Edge cases

- `"()"`: 0, already valid.
- `"((("`: 3, all opening parentheses unmatched.
- `")))"`: 3.
- `")("`: 2, despite equal counts.
- `"())"`: 1.
- `"())("`: 2.
- A single character: 1 either way.
