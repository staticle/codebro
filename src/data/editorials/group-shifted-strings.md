Given a list of lowercase strings, group together those that belong to the same endless shifting sequence, where a shift moves every letter by the same amount modulo 26. Up to 200 strings of length 50. The naive trap is to compare strings pairwise and try all 26 shifts for each candidate - correct but quadratic in the number of strings, with a 26-factor. A canonical key turns the grouping into a single hash-map pass.

## Approach

Normalize every string so that its first character becomes `a`. If the first character is `d` letters into the alphabet, subtract `d` from every character, wrapping around with `+26` when the result falls before `a`. Two strings that differ by a shift produce the same normalized string, so the normalized form is the group key.

```text
groups = empty map
for s in strings:
    d = ord(s[0]) - ord("a")
    key = []
    for c in s:
        x = ord(c) - d
        if x < ord("a"):
            x += 26
        key.append(chr(x))
    groups[join(key)].append(s)
return values of groups
```

Only one wrap adjustment is needed: `d <= 25`, so `ord(c) - d >= ord("a") - 25`, and adding 26 brings it into `[ord("a"), ord("a") + 25]`.

Let `key(s)[i] = (s[i] - s[0]) mod 26`. If `t` is `s` shifted by `k`, then `t[i] = s[i] + k`, so `t[i] - t[0] = s[i] - s[0]` and the keys agree. Conversely, if two strings have the same key, then `t[i] - t[0] = s[i] - s[0]`, so `t[i] = s[i] + (t[0] - s[0])`: `t` is `s` shifted by a fixed amount. The key therefore distinguishes exactly the shifting sequences. Every string is appended to exactly one bucket, so the buckets partition the input and returning the map's values gives exactly the desired groups, in any order.

## Complexity

- **Time:** `O(N * L)` - each of `N` strings of length `L` is normalized once, with expected `O(1)` hash operations per key.
- **Space:** `O(N * L)` - the keys and the grouped original strings.

## Edge cases

- Single-character strings: every one normalizes to `a`, so `a` and `z` share a group.
- Different lengths can never group: normalized keys have the length of the original.
- Duplicate strings: both copies land in the same bucket.
- Wrap-around cases such as `az` and `ba`: both normalize to `az`.
- A single input string: one group.
- Already-identical strings: one bucket, as expected.
