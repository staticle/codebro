Given a lowercase string `s` of up to 1000 characters, decide whether every character that appears in it appears the same number of times. The easy trap is to compare all 26 letter counts for equality: letters that never occur have count 0, so a string like `"abc"` would be rejected even though all present letters occur once. The other trap is quadratic counting, re-scanning the string for each character.

## Approach

Count the letters in one pass over a 26-slot array, then compare only the non-zero counts:

1. `cnt[c - 'a'] += 1` for every character.
2. Walk `cnt`, skipping zeros. The first non-zero count becomes `expected`.
3. If any later non-zero count differs from `expected`, return `false`; otherwise `true`.

```text
cnt[26] = 0
for c in s:
    cnt[c] += 1

expected = 0
for x in cnt:
    if x == 0: continue
    if expected == 0: expected = x
    else if x != expected: return false
return true
```

The invariant is that once `expected` is set, it is the frequency of the first present character seen, and every present character processed afterwards has matched it. Zero entries are skipped because absent letters do not appear in `s` and therefore impose no constraint - including them would demand that unused letters occur as often as used ones, which is never true. When the loop finishes, all present characters share `expected`, which is exactly the definition of a good string.

## Complexity

- **Time:** $O(n)$ - one pass over the string plus one pass over the fixed 26-slot table.
- **Space:** $O(1)$ - the table has 26 entries regardless of input size.

## Edge cases

- A single character, or a string where every letter occurs once, is good.
- `"aaabb"` is not good: `a` occurs 3 times and `b` twice.
- `"abacbc"` is good: all three letters occur twice.
- Absent letters are ignored, so `"abc"` (three letters, each once) returns `true`.
- A string made of one repeated letter returns `true` - there is only one frequency to compare against itself.
- Case never matters: the input is guaranteed lowercase, so a direct 26-slot index is safe.
