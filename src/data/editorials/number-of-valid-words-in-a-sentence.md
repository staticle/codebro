A sentence is tokens separated by spaces, where a token may contain lowercase letters, digits, hyphens and the punctuation `!`, `.`, `,`. A token is a valid word when it has no digits, at most one hyphen (with lowercase letters on both sides), and at most one punctuation mark, which must be the last character. Count valid tokens; there may be several spaces between tokens. The naive trap is a loose regex: it is easy to accept `"a--b"`, `"ab-"`, `"a!b"` or `"c.,"`, or to split on a single space and accidentally count empty strings. The reference checks each token character by character.

## Approach

Split the sentence on whitespace and validate each token with one scan, remembering whether a hyphen has already been used:

```text
valid(token):
    if token is empty: return false
    hyphen_seen = false
    for i, c in token:
        if c is a digit: return false
        if c in "!.," and i < len(token) - 1: return false
        if c == "-":
            if hyphen_seen or i == 0 or i == len(token) - 1: return false
            if token[i-1] is not a letter or token[i+1] is not a letter: return false
            hyphen_seen = true
    return true
return count of tokens where valid(token)
```

The scan rejects exactly the rule violations: any digit is fatal; punctuation is allowed only at the final index; a hyphen must be the first one, interior, and surrounded by letters. A token with no violations satisfies every rule, so the predicate is exact. Tokens are independent, so summing the predicate counts the valid words; empty tokens from repeated spaces are rejected by the length check.

## Complexity

- **Time:** $O(|sentence|)$ - each character is examined once across all tokens.
- **Space:** $O(|sentence|)$ for the split tokens, $O(1)$ auxiliary.

## Edge cases

- `"."`, `"!"`, `"a!"`: punctuation alone at the end is valid.
- `"-ab"`, `"ab-"`: a hyphen at an end is invalid.
- `"a--b"`: a second hyphen is invalid.
- `"a-b."`: valid - one interior hyphen and one trailing punctuation.
- `"a!b"`, `"c.,"`: punctuation not at the end is invalid.
- `"1-s"`, `"b8d!"`: digits make the token invalid.
- `"stone-game10"`: invalid because of the digits.
- Multiple spaces: empty tokens are rejected, not counted.
- `"cat and  dog"`: three valid words.
