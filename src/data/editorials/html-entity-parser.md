Replace six HTML entities with their characters: `&quot;` → `"`, `&apos;` → `'`, `&amp;` → `&`, `&gt;` → `>`, `&lt;` → `<`, and `&frasl;` → `/`. The text can be $10^5$ characters long and may contain any ASCII character, including other ampersand sequences such as `&ambassador;`, which must be left alone.

The naive trap is a chain of `replace` calls. If `&amp;` is replaced before `&quot;`, the input `&amp;quot;` first becomes `&quot;` and then `"` - a double decode that the single-pass parser must not do. Replacing in the opposite order fixes that example but breaks others, and a regex like `&[a-z]+;` would wrongly rewrite unknown entities.

## Approach

Store the six entities in a dictionary and walk the text with one index. At each position try every entity length from 1 to 7 - the longest entity, `&frasl;`, has 7 characters - and if the slice is a key, emit its replacement and jump past it. Otherwise emit the current character and advance by one.

```text
d = {"&quot;": "\"", "&apos;": "'", "&amp;": "&", "&gt;": ">", "&lt;": "<", "&frasl;": "/"}
i = 0
ans = []
while i < len(text):
    for l in 1 .. 7:
        if text[i : i+l] in d:
            ans.append(d[text[i : i+l]])
            i += l
            break
    else:
        ans.append(text[i])
        i += 1
return join(ans)
```

No entity is a prefix of another, so at most one length can match at a given position; trying lengths in increasing order therefore never commits to a short match and misses a longer one.

By induction on $i$, after each step the output equals the decoding of `text[0:i]` under the rule "replace only the six known entities". The step either consumes a complete entity - exactly one allowed replacement - or copies one character that cannot start any entity. Unknown sequences like `&ambassador;` contain no matching prefix, so their characters are copied verbatim.

## Complexity

- Time: $O(n)$ - at most 7 constant-length comparisons per character.
- Space: $O(n)$ for the output (the dictionary is constant size).

## Edge cases

- `&ambassador;` - unchanged; it is not one of the six entities.
- `&amp;gt;` - becomes `&gt;`, not `>`; only one pass, no re-decoding.
- Text with no `&` - returned as is.
- An entity at the very end - the slice check must clamp at the string length.
- Consecutive entities - each is consumed independently.
- `&amp;` alone - becomes `&`.
