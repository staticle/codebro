`replacements` maps single uppercase letters to short values that may themselves contain `%X%` placeholders, and `text` is a sequence of placeholders (joined by underscores) that must be fully expanded. Dependencies are guaranteed acyclic, with at most 10 keys and values of at most 8 characters. The naive trap is a single left-to-right pass over `text`: it leaves behind placeholders introduced by the replacement values, and some keys must be expanded before others.

## The key observation

Expansion is a small rewrite system with one rule per key, and acyclicity guarantees that every key expands to a placeholder-free string. So expand a key by recursively expanding every placeholder inside its value, and expand the text the same way.

## Approach

- Build a dictionary from key to value.
- `expand(s)`: if `s` contains no `%`, return it.
- Find the first `%` at `i` and the next `%` at `j`; the key is `s[i+1:j]`.
- Return `s[:i] + expand(d[key]) + expand(s[j+1:])` - the fully expanded key, followed by the expansion of the rest.
- Start with `expand(text)`.

```text
d = { key: value for [key, value] in replacements }

expand(s):
    i = index of first '%' in s
    if i == -1: return s
    j = index of next '%' after i
    if j == -1: return s
    key = s[i+1 : j]
    return s[:i] + expand(d[key]) + expand(s[j+1:])

return expand(text)
```

By induction along the dependency order, `expand(d[key])` returns the fully substituted value of `key`: a value with no placeholders is returned unchanged, and each placeholder inside it is replaced by the expansion of a key that cannot depend back on `key`, so the induction applies. `expand(s)` replaces the first placeholder and recursively expands both the prefix before it and the remainder after it, so every placeholder occurrence in `s` is eventually replaced and none survives. Underscores are ordinary characters and are preserved.

## Complexity

- **Time:** `O(L D)` where `L` is the fully expanded length and `D` the nesting depth - each output character is produced by a chain of at most `D` expansions, and without memoization repeated placeholders are expanded again.
- **Space:** `O(L D)` for the intermediate strings held by the recursion, with `O(L)` for the final result.

## Edge cases

- A value with several placeholders, such as `%A%%B%`.
- A placeholder at either end of a value.
- Chains like `A -> %B%`, `B -> x`.
- A key occurring more than once in the text or in other values.
- Underscores between placeholders: kept as literals.
