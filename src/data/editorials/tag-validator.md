Validate an XML-like snippet built from tags and CDATA sections. The whole code must be exactly one closed tag, tag names are 1 to 9 uppercase letters, start and end tags must match with proper nesting, every `<` needs a following `>`, and `<![CDATA[ ... ]]>` content is opaque: anything up to the first `]]>` is plain text, even if it looks like a tag. The naive traps are a regex that validates inside CDATA, a parser that accepts trailing text after the root closes, or one that matches `</A>` against any open `A` instead of the innermost one.

## Approach

Scan left to right with a stack of open tag names.

- At the top of each iteration, if the index is not 0 and the stack is empty, the root has already closed while characters remain: invalid.
- If the next nine characters are `<![CDATA[`, jump to the first `]]>` after them. If none exists, invalid; otherwise continue just past it. Nothing inside is parsed.
- Otherwise if the next two characters are `</`, the name runs from `i + 2` to the next `>`. If there is no `>`, or the name fails `check`, or the stack is empty, or the popped top is not that name, invalid.
- Otherwise if the character is `<`, the name runs from `i + 1` to the next `>`; validate it and push it.
- Any other character is ordinary text: advance one position.
- The code is valid iff the stack is empty at the end.

`check(tag)` is `1 <= len(tag) <= 9` and every character uppercase.

```text
check(tag): return 1 <= len(tag) <= 9 and all chars uppercase

stack = []
i = 0
while i < len(code):
    if i != 0 and stack is empty: return false
    if code[i:i+9] == "<![CDATA[":
        i = find("]]>", i + 9)
        if i < 0: return false
        i += 2
    else if code[i:i+2] == "</":
        j = i + 2
        i = find(">", j)
        if i < 0: return false
        t = code[j:i]
        if not check(t) or stack is empty or stack.pop() != t: return false
    else if code[i] == "<":
        j = i + 1
        i = find(">", j)
        if i < 0: return false
        t = code[j:i]
        if not check(t): return false
        stack.push(t)
    i += 1
return stack is empty
```

The stack invariant is that it holds exactly the currently open tags, innermost on top. A start tag pushes, an end tag pops only when it matches the top, and CDATA advances past text that must not affect the stack. The early exit enforces that nothing appears outside the root tag, and the final emptiness check enforces that the root itself is closed. Rule 6 is respected because everything between `<` (or `</`) and the next `>` is treated as the name.

## Complexity

- **Time:** `O(n)` - the index only moves forward, and each `find` scans a range that is then skipped.
- **Space:** `O(n)` for the stack in the worst case (deeply nested tags).

## Edge cases

- `<A></A>` is valid; `<A>` and `</A>` are not.
- `<A></B>` fails the stack-top comparison, and `<A><B></A></B>` fails on the mismatched pop.
- Text after the root, `<A></A>x`, is rejected because the stack is empty at a non-zero index.
- CDATA may contain `<`, `>` or tag-like text; `<![CDATA[x]]>` is skipped wholesale.
- An unterminated CDATA or an unmatched `<` returns false.
- `<A/>` is invalid because `/` is not an uppercase letter.
