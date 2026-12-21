This is a JavaScript parsing problem: implement `jsonParse(str)` without calling the built-in `JSON.parse`. The input is guaranteed valid JSON - strings, numbers, arrays, objects, booleans and null - with no invisible characters, and can be $10^5$ characters long, so recursion depth and repeated scanning both matter. The naive traps are regex splitting on commas and brackets (it breaks on nested structures and on delimiters inside strings), and parsing each token by handing it back to `JSON.parse`, which defeats the exercise and mishandles nesting.

## The key observation

JSON's grammar is LL(1): after skipping nothing (no whitespace is promised), the first character of a value decides its production - `{` object, `[` array, `"` string, `t` true, `f` false, `n` null, otherwise a number. So one left-to-right cursor with one recursive function per production is enough; no backtracking or lookahead beyond a single character is needed.

## Approach

Keep `i`, the index of the next unconsumed character. `parseValue` dispatches on `str[i]`. `parseObject` consumes `{`, then loops: `}` ends it, `,` is skipped, otherwise it parses a string key, skips `:`, parses a value and defines the property. `parseArray` is the same without keys. `parseString` consumes up to the closing quote, and on a backslash it takes the next character literally. `parseNumber` collects characters until `,`, `}` or `]`, then applies `Number`. The literals advance the cursor by their fixed lengths.

```text
parseValue():
    c = str[i]
    if c == '{': return parseObject()
    if c == '[': return parseArray()
    if c == '"': return parseString()
    if c == 't': i += 4; return true
    if c == 'f': i += 5; return false
    if c == 'n': i += 4; return null
    return parseNumber()

parseObject():
    obj = {}; i += 1
    while i < n:
        if str[i] == '}': i += 1; break
        if str[i] == ',': i += 1; continue
        key = parseString(); i += 1   # skip ':'
        defineOwn(obj, key, parseValue())
    return obj
```

(`parseArray` replaces the key/colon part with a direct `push` of `parseValue()`.)

The invariant is that before each call `i` points at the first character of an encoded value, and on return `i` points just past it while the returned value is exactly that encoding. Each production consumes its delimiters and recurses only on strictly shorter suffixes, so the induction on the remaining length proves it. Strings are consumed atomically, so `,`, `}` or `:` inside them never confuse the structure, and numbers end exactly at the structural delimiters. Using `Object.defineProperty` for keys keeps a `"__proto__"` key an own data property instead of mutating the prototype.

## Complexity

- **Time:** `O(n)` - every character is consumed exactly once by the cursor.
- **Space:** `O(d)` call stack for nesting depth `d`, plus the parsed output itself.

## Edge cases

- Top-level primitives: `"true"`, `"42"` and a quoted string all go through `parseValue`.
- Empty `{}` and `[]`: the closing bracket is seen immediately.
- Deep nesting: recursion depth can reach `n`, the known limit of the recursive reference.
- Numbers with sign, fraction or exponent: `Number` handles them; the collector stops only at structural characters.
- Strings containing spaces, colons, commas or brackets: parsed correctly because the string scanner ignores them.
- Escape sequences: handled by consuming the backslash and taking the next character, even though the constraints say they will not appear.
- A `"__proto__"` key: defined as an own property, no prototype pollution.
