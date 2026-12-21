The string contains lowercase letters and balanced parentheses. Every matched pair reverses the substring inside it, applied innermost-first, and the brackets disappear from the result. Length is at most 2000. The naive trap is to locate the innermost pair, rebuild the whole string, and repeat: each rebuild copies everything, indices shift after every reversal, and recursion over substrings has the same quadratic copying with harder nested bookkeeping.

## Approach

Keep a stack of characters. Letters and opening brackets are pushed as they come. When a closing bracket arrives, pop characters into a temporary buffer until the top is `(`, discard that `(`, then push the buffer back. Popping from the top yields the enclosed characters in reverse order, and pushing them back in that order stores the reversal. Because the innermost pair closes first, its reversal is already in the stack when an outer pair closes, so the outer reversal flips the inner result again - exactly what "starting from the innermost" requires.

```text
stack = []
for c in s:
    if c == ')':
        t = []
        while stack.top != '(':
            t.push(stack.pop())
        stack.pop()          // remove '('
        for x in t:
            stack.push(x)
    else:
        stack.push(c)
return join(stack)
```

Invariant: after processing a prefix, the stack is the fully reduced form of that prefix - letters and completed pairs in order, with unmatched `(` kept as markers. When `)` arrives, the entries above the nearest `(` are exactly the reduced content of its matching pair, since inner pairs were reduced when their own `)` was handled. Popping them into `t` reverses them, and pushing `t` back stores that reversal, which is precisely the required operation. Balanced input means no `)` lacks a partner and no `(` is left at the end, so the final stack is the bracket-free answer.

## Complexity

- **Time:** `O(n^2)` in the worst case - a character can be moved once per enclosing pair, and nested pairs each reverse a long segment. With `n <= 2000` this is small.
- **Space:** `O(n)` for the stack and the temporary buffer.

## Edge cases

- No parentheses: the stack is the original string.
- `"(abcd)"`: the inner content is reversed to `dcba`.
- `"(u(love)i)"`: `love` is reversed first, then the whole `ulovei` becomes `iloveu`.
- `"()"`: empty content, contributes nothing.
- Adjacent pairs `"(ab)(cd)"`: each is reversed independently to `badc`.
- Letters outside a pair stay where they are unless an enclosing pair reverses them.
