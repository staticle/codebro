We have a string `s` and `k` replacement operations given as parallel arrays `indices`, `sources` and `targets`. Operation `i` replaces `sources[i]` with `targets[i]` only if `sources[i]` occurs at `indices[i]` in the original string, and all operations happen simultaneously - replacements never shift each other's indices. The test data guarantees that matching replacements do not overlap. The naive trap is to apply the operations one at a time to a mutable string: after the first replacement, every later index refers to a different position.

## The key observation

Because each operation is judged against the untouched `s`, we can validate all of them first and record at most one valid operation per starting index. Then a single left-to-right scan rebuilds the string, copying ordinary characters and jumping over each matched source.

## Approach

- Create `d`, an array of `-1` with one entry per character of `s`.
- For each operation `k`, let `i = indices[k]`. If `s.startswith(sources[k], i)`, set `d[i] = k`.
- Scan `i` from `0` to `n - 1`. If `d[i] != -1`, append `targets[d[i]]` and advance `i` by the length of `sources[d[i]]`; otherwise append `s[i]` and advance by one.
- Join the appended pieces.

```text
d = [-1] * len(s)
for k in range(len(indices)):
    i = indices[k]
    if s starts with sources[k] at i:
        d[i] = k

ans = []
i = 0
while i < len(s):
    if d[i] != -1:
        ans.append(targets[d[i]])
        i += len(sources[d[i]])
    else:
        ans.append(s[i])
        i += 1
return join(ans)
```

`d[i]` is set exactly when operation `i`'s source matches the original string at that position, so the scan reproduces the simultaneous semantics: each accepted source occupies a span of the original and is replaced as a whole, while characters outside accepted spans are copied unchanged. The non-overlap guarantee means no accepted span starts inside another, so the jump never skips a pending operation; a source that runs past the end simply fails `startswith`. Input order is irrelevant because operations are keyed by index, not processed in array order.

## Complexity

- **Time:** `O(n + k * L)` where `L` is the longest source - each `startswith` compares up to `L` characters, and the scan is linear.
- **Space:** `O(n)` for the index map and the output.

## Edge cases

- No source matches: the original string is returned.
- A source longer than the remaining suffix: `startswith` fails, nothing is replaced.
- A replacement starting at the last character works if the one-character source matches.
- Targets may be shorter or longer than sources; the scan uses source lengths only.
- Unsorted `indices` are fine because `d` is indexed by position.
- A target that contains another source is never re-processed - matching happened against the original.
