For every pair `i < j`, count when `words[i]` is both a prefix and a suffix of `words[j]`. Both bounds are tiny - at most 50 words of at most 10 characters - so the honest double loop with `startswith`/`endswith` is the right solution. The trap is to build a trie or otherwise over-engineer it, or to compare a longer word against a shorter one: the candidate prefix must be the shorter string, and it must come from an earlier index.

## Approach

- For each index `i`, let `s = words[i]`.
- For each later word `t = words[j]`, `j > i`, check `t.startswith(s) and t.endswith(s)`.
- Add one for each true check - in Python a boolean adds as `0` or `1`.

```text
ans = 0
for i in 0 .. n - 1:
    for j in i + 1 .. n - 1:
        s = words[i]
        t = words[j]
        if t starts with s and t ends with s:
            ans += 1
return ans
```

Every index pair with `i < j` is visited exactly once, and the condition tested is precisely `isPrefixAndSuffix(words[i], words[j])`, so the accumulated sum equals the required count. `startswith`/`endswith` also return false when `s` is longer than `t`, so no explicit length check is needed, and equal words correctly count because a string is a prefix and a suffix of itself.

## Complexity

- **Time:** `O(n^2 * L)` - about `n^2 / 2` pairs, each compared over at most `L = 10` characters.
- **Space:** `O(1)` beyond the input.

## Edge cases

- A single word: no pairs, answer `0`.
- Two identical words (`["a", "a"]`): counted once.
- A longer word before a shorter one (`["abab", "ab"]`): not counted, because the pair is checked only in the `i < j` direction.
- Words sharing only a prefix or only a suffix: not counted.
- Words with no characters in common: the first character check already fails.
