Given a valid parentheses string of up to 10^5 characters, split it into primitive balanced blocks and strip the first and last character of each block. The naive trap is repeatedly locating balanced prefixes by scanning and slicing: correct, but `O(n^2)` if done with string slicing in a loop, and stack-based rebuilding is more machinery than the problem needs.

## The key observation

The outermost parentheses of a primitive are exactly the ones that move the nesting depth between 0 and 1: the `(` that takes the depth from 0 to 1 and the `)` that takes it from 1 to 0. Every other parenthesis belongs to the interior.

## Approach

Walk the string once with a depth counter and an output buffer.

- On `(`: increment the depth, and append the character only if the new depth is greater than 1.
- On `)`: decrement the depth, and append the character only if the remaining depth is greater than 0.
- Join the buffer.

```text
depth = 0
out = []

for c in s:
    if c == '(':
        depth += 1
        if depth > 1:
            out.append(c)
    else:
        depth -= 1
        if depth > 0:
            out.append(c)

return join(out)
```

Because `s` is valid, the depth never goes negative and returns to 0 exactly at primitive boundaries; the depth before a character is its nesting level. A `(` producing level 1 opens a primitive and is dropped, while one producing level at least 2 is inside and kept. A `)` dropping level 1 to 0 closes a primitive and is dropped, while one leaving level at least 1 is inside and kept. Hence the output is exactly the concatenation of all primitive blocks with their outer pair removed.

## Complexity

- **Time:** `O(n)` - one pass, constant work per character.
- **Space:** `O(n)` for the output buffer.

## Edge cases

- `"()"`: the only primitive is empty inside, so `""`.
- `"()()"`: two primitives, both empty inside, so `""`.
- `"(()())"`: one primitive, returns `"()()"`.
- `"((()))"`: returns `"(())"`.
- `"(()())(())"`: returns `"()()()"`.
- Maximum length: handled in a single linear pass, no repeated slicing.
