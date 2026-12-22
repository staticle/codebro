Each token is a lowercase word, `#`, and a key; decrypting shifts every letter backward by the key with wraparound, and tokens are rejoined by single spaces. The keys can be up to `10^9`, so the naive trap is shifting by the raw key (slow, or overflowing in fixed-width languages), using a negative modulo, or reversing the word instead of rotating it.

## Approach

Split on spaces. For each token, find `#`, parse the key, reduce it modulo 26, and map each letter `c` to `'a' + (c - 'a' - shift + 26) % 26`. Join the decrypted words.

```text
ans = []
for token in s.split(" "):
    h = index of '#' in token
    shift = int(token[h+1:]) % 26
    word = ""
    for c in token[0:h]:
        word += chr('a' + (ord(c) - ord('a') - shift + 26) % 26)
    ans.append(word)
return join(ans, " ")
```

Adding 26 before the modulo keeps the operand non-negative, so the result is the unique letter `shift` positions earlier cyclically. Shifting by `key % 26` is the same as shifting by `key` because the alphabet repeats every 26 letters. The `#` occurs exactly once per token and never inside the word, so the split between letters and key is unambiguous, and processing tokens in order reproduces the message exactly.

## Complexity

- **Time:** `O(|s|)` - each character is processed once.
- **Space:** `O(|s|)` for the output.

## Edge cases

- Key a multiple of 26: the word is unchanged.
- Key larger than 26, e.g. `27`: equivalent to a shift of 1.
- `'a'` shifted back by 1 wraps to `'z'`.
- Single-letter words, e.g. `a#0` → `a`.
- Keys near `10^9`: reduce modulo first; no overflow.
- Tokens are separated by exactly one space with no leading or trailing spaces, so a plain split is safe.
- Only digits appear after `#`, so parsing the rest of the token as the key is correct.
