A letter is special when it appears in both lowercase and uppercase somewhere in `word`, and we count letters, not occurrences. With `word` at most 50 characters this is easy, but the naive trap is double counting: in `"aaAbcBC"` the letter `a` occurs three times yet contributes once. Only presence matters - a letter is special exactly when it occurs at least once in each case, no matter how often or in what order.

## Approach

- Mark presence in a boolean table indexed by character code while scanning `word`.
- For each `i` in `0..25`, count it if both `'a' + i` and `'A' + i` are marked.

```text
seen = array of false indexed by char code
for c in word:
    seen[c] = true
ans = 0
for i in 0 .. 25:
    if seen['a' + i] and seen['A' + i]:
        ans += 1
return ans
```

After the scan, `seen[c]` is true exactly when `c` occurs at least once, so the second loop counts exactly the letters that have both cases present, once each regardless of frequency. Indexing by character code avoids any case-conversion arithmetic and treats upper and lower case as separate entries. The invariant behind the answer is simply: a letter contributes iff `seen` holds both its lowercase and its uppercase code, and the loop tests that pair for every letter exactly once.

## Complexity

- **Time:** `O(n + 26)` - one pass over the string plus one over the alphabet.
- **Space:** `O(1)` - a fixed table of about 123 entries.

## Edge cases

- All lowercase or all uppercase: `0`.
- Repeated letters: counted once, so `"aaAbcBC"` gives 3.
- `"abBCab"` gives 1 - only `b` has both cases; `a` has no `A` and `C` has no `c`.
- Single character: `0`.
- A letter with both cases but many occurrences, such as `"aAaAaA"`, still contributes exactly 1.
- Order does not matter in this version: `"aA"` and `"Aa"` both give 1.
- `"zZ"` gives 1 - the table spans the whole alphabet, not just the first letters.
