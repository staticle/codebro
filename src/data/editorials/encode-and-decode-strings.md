We need a reversible encoding of a list of strings into one string. The strings are arbitrary ASCII, so the naive trap - joining them with a separator - fails as soon as a string contains that separator, and escaping schemes get fiddly fast. The fix is to stop searching the payload entirely: prefix each string with its length.

## Approach

For each string, write its length as exactly four characters (decimal, right-aligned, space-padded), then the string itself. The reference implementations do exactly this: JavaScript pads with `padStart(4, " ")`, Rust formats with width `{:4}`, and Ruby uses `'%4d'`. Decoding reads four characters, parses them as an integer (leading spaces are harmless), takes that many following characters as one string, and advances past the frame. Repeat until the input is exhausted. An empty string encodes as four spaces and a zero.

Four digits cover lengths up to 9999, and the constraints cap each string at 200, so the field never overflows. Because the decoder never scans for a delimiter, any character content works - spaces, digits, quotes, whatever - which is exactly the generalized algorithm the follow-up asks for. If lengths could exceed the field, widen it or switch to a decimal length followed by a delimiter.

```text
encode(strs):
    out = ""
    for s in strs:
        out += pad_left(decimal(len(s)), 4, " ") + s
    return out

decode(data):
    out = []
    i = 0
    while i < len(data):
        length = int(data[i .. i + 3])
        out.append(data[i + 4 .. i + 4 + length - 1])
        i += 4 + length
    return out
```

The length field has fixed width and the payload length is known before reading it, so each frame has exactly one interpretation. By induction on the number of frames, the decoder reproduces each original string and lands the cursor at the start of the next frame; encode and decode are therefore inverses on lists of strings. Note that the repository's reference solutions implement `encode`, the entry point the judge calls; `decode` is its inverse as described.

## Complexity

- **Time:** `O(N)` where `N` is the total number of characters - each character is written or read once.
- **Space:** `O(N)` for the encoded string and the decoded output.

## Edge cases

- Empty string elements: encoded as `"   0"`, decoded back to `""`.
- Payloads that look like length prefixes or contain spaces and digits: still unambiguous, because only the first four characters of a frame are read as a length.
- A 200-character string: fits comfortably in four digits.
- An empty list: encodes to the empty string, which decodes to an empty list.
- Non-ASCII text would need a byte-oriented length; the ASCII guarantee is what keeps character and byte counts equal here.
