The string contains round-bracket pairs holding non-empty keys, and a list of key/value pairs tells you what each key means. Every bracketed key must become its value, or `?` when the key is unknown, while text outside brackets is copied untouched. Brackets never nest, every knowledge key is unique, and the same key may appear in several pairs. The naive trap is a global string replace per knowledge entry: quadratic in the worst case, and it would also rewrite key text that appears outside brackets. A single left-to-right scan solves both problems.

## Approach

- Build a hash map from each `knowledge` pair.
- Walk the string with an index `i`. If `s[i]` is `(`, find the next `)` at index `j`, take the key `s[i+1..j)`, append the map value or `?`, and jump `i` to `j`. Otherwise append `s[i]`.
- Advance `i` and continue until the string ends; the appended pieces form the answer.

```text
d = { key: value for (key, value) in knowledge }
ans = []
i = 0
while i < len(s):
    if s[i] == '(':
        j = index of the next ')' after i
        ans.append(d.get(s[i+1 : j], '?'))
        i = j
    else:
        ans.append(s[i])
    i += 1
return join(ans)
```

At each step the output collected so far equals the evaluation of the prefix already consumed. Characters outside a pair are copied verbatim, and a pair is replaced exactly when its closing bracket is reached. No nesting means the first `)` after `(` is its partner, so the extracted key is exactly the bracket contents. Unknown keys become `?` by construction, and lookups are exact because knowledge keys are unique. When the scan ends every character has been consumed exactly once, so the collected output is the full evaluation.

## Complexity

- **Time:** `O(n + K)` where `K` is the total length of knowledge keys and values - one pass over `s`, one map build, and one lookup per pair; the key characters inside `s` are themselves bounded by `n`.
- **Space:** `O(n + K)` - the map plus the output buffer.

## Edge cases

- No brackets at all: the string is returned unchanged.
- Empty `knowledge`: every pair becomes `?`.
- The same key in several pairs: each occurrence is replaced.
- Adjacent pairs such as `(a)(b)`: after a replacement `i` moves to `)` and then past it.
- A pair at the very start or end: no special handling needed.
- Plain letters that spell a key outside brackets stay untouched, unlike with global replace.
