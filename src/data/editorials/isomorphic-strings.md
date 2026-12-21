Two strings are isomorphic if one can be turned into the other by a consistent character substitution: every occurrence of a character maps to the same replacement, order is preserved, and two different characters may not collapse onto the same target. The naive trap is checking only that the same source character always maps to the same target character. That is a one-way check and it accepts strings that are not isomorphic: `s = "ab"`, `t = "aa"` has `a -> a` and `b -> a`, consistent in that direction, but two source characters share one target. The mapping must be a bijection.

## Approach

Maintain two maps: `d1` from `s` characters to `t` characters, and `d2` from `t` back to `s`. Walk the strings in lockstep with `zip`. For each pair `(a, b)`:

- if `a` is already mapped and its image is not `b`, the substitution is inconsistent;
- if `b` is already mapped from a different character, two sources would collide on one target;
- otherwise record `d1[a] = b` and `d2[b] = a`.

If every pair passes, the strings are isomorphic.

```text
d1 = {}, d2 = {}
for (a, b) in zip(s, t):
    if (a in d1 and d1[a] != b) or (b in d2 and d2[b] != a):
        return false
    d1[a] = b
    d2[b] = a
return true
```

Correctness follows from what the two maps enforce. `d1` being a consistent function means replacing every `a` by `d1[a]` reproduces `t` exactly. `d2` being consistent means that function is injective - no two characters of `s` produce the same character of `t` - which is exactly the "no two characters may map to the same character" rule. Together they describe a bijection between the used characters. Conversely, if an isomorphism exists it is unique, so it must agree with every recorded entry, and the loop never returns false for a true case.

## Complexity

- **Time:** `O(n)` - one pass over the string, with `O(1)` map operations.
- **Space:** `O(1)` for ASCII input - at most 256 entries per map - or `O(alphabet)` in general.

## Edge cases

- Identical strings: every character maps to itself; returns `true`.
- `"egg"` and `"add"`: `e -> a`, `g -> d`; returns `true`.
- `"foo"` and `"bar"`: `o` would map to both `a` and `r`; returns `false`.
- `"ab"` and `"aa"`: caught by the reverse map; returns `false`.
- Single-character strings: always `true`.
- A character mapping to itself is allowed; only collisions are forbidden.
