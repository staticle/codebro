`s` is a valid mixture of one-digit codes `1`-`9` (mapping to `a`-`i`) and two-digit codes `10#`-`26#` (mapping to `j`-`z`), and the input guarantees a unique decoding. The naive traps are checking `s[i + 1] == '#'` - the marker sits two digits ahead, not one - or splitting on `#`, which lumps the preceding single digits into the code.

## Approach

Scan left to right with index `i`:

- If `i + 2 < n` and `s[i + 2] == '#'`, the token is `s[i:i+2]`, so convert those two digits and advance `i` by 3.
- Otherwise the token is the single digit `s[i]`, so convert it and advance by 1.
- Convert a numeric code `v` to a letter with `chr(v + ord('a') - 1)`.

```text
ans = []
i = 0
while i < n:
    if i + 2 < n and s[i + 2] == '#':
        ans.append(letter(int(s[i:i+2])))
        i += 3
    else:
        ans.append(letter(int(s[i])))
        i += 1
return join(ans)
```

The `#` is by definition the third character of a two-digit token, so the lookahead identifies exactly those tokens; any other digit must be a one-digit code, whose value is in `1..9` and maps to `a..i`. Each iteration consumes exactly one token, so the scan terminates at `n` and emits one letter per token. Validity of the input rules out ambiguity such as a lone `1#` or a two-digit code missing its marker, so the greedy choice never needs to backtrack.

## Complexity

- **Time:** `O(n)` - constant work per consumed character.
- **Space:** `O(n)` for the output string; `O(1)` auxiliary.

## Edge cases

- `"10#11#12"` decodes to `"jkab"`.
- `"1326#"` decodes to `"acz"` - single digits `1`, `3`, then `26#`.
- No `#` at all: every digit is a one-digit code.
- A `#` at the end: the lookahead test handles the last token with `i + 2 == n - 1`.
- Length 1, e.g. `"1"`: returns `"a"`.
- `"26#"` returns `"z"`, and `"9"` returns `"i"`.
