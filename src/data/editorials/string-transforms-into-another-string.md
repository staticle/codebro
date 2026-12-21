A conversion replaces every occurrence of one character at once with any other lowercase letter. Decide whether some sequence of conversions turns `str1` into `str2`, both up to length `10^4`. The naive trap is to simulate conversions or to check only that the position-wise mapping is one-to-one - order matters, because converting a character whose target still has to change merges the two groups irreversibly.

## The key observation

Because a conversion is global, all positions holding the same source character must agree on their target: if `str1[i] == str1[j]` but `str2[i] != str2[j]`, it is impossible. Otherwise the mapping `f` is well defined, and an acyclic mapping can be executed in reverse dependency order - convert the most downstream character first - so no scratch space is needed. A cycle such as `a -> b -> a` does need a temporary letter that appears nowhere in `str2`. Such a letter exists iff `str2` uses fewer than 26 distinct characters. If `str2` uses all 26, no conversion is possible at all: the last conversion would erase some letter the final string still needs, so the only reachable string is `str1` itself.

## Approach

- If `str1 == str2`, return `true` (zero conversions).
- If `str2` contains all 26 letters, return `false`.
- Walk the pairs; record `f[a] = b`, and fail if a source letter was already mapped to a different target.
- Otherwise return `true`.

```text
if str1 == str2: return true
if str2 has 26 distinct letters: return false
f = {}
for a, b in zip(str1, str2):
    if a in f and f[a] != b: return false
    f[a] = b
return true
```

Necessity: consistency of `f` is forced by the global replacement, and the all-26 case is impossible as argued. Sufficiency: with a spare letter `z` absent from `str2`, break each cycle by converting one character to `z`, rotating the cycle, and converting `z` to the final target; acyclic chains run in dependency order. Every conversion either fixes a character or moves it along its required path, so the process terminates at `str2`.

## Complexity

- **Time:** `O(n + 26)` - one pass over the strings.
- **Space:** `O(1)` - a 26-entry map and alphabet check.

## Edge cases

- Already equal: `true`, even when `str2` uses all 26 letters.
- Inconsistent map: `str1 = "aa"`, `str2 = "ab"` gives `false`.
- Pure cycle with a spare letter: `"ab" -> "ba"` gives `true` (e.g. `a -> c`, `b -> a`, `c -> b`).
- Cycle with no spare: `str2` containing all 26 letters and differing from `str1` gives `false`.
- Single-character strings: always `true`, with at most one conversion.
