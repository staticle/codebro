You are given a list of lowercase words and a prefix, and must count the words that start with the prefix. With at most 100 words of at most 100 characters, the input is tiny - at most `10^4` character comparisons - so the direct scan is optimal in practice. The naive traps are using a substring search instead of a prefix test (`"at"` occurs inside `"pat"` but is not its prefix) and forgetting that a word shorter than the prefix can never match.

## Approach

For each word, check its length and compare the first `len(pref)` characters; count the matches.

```text
ans = 0
for w in words:
    if len(w) >= len(pref) and w[0:len(pref)] == pref:
        ans += 1
return ans
```

The test is exactly the definition: `pref` is a prefix of `w` if and only if `w` is at least as long as `pref` and their first `len(pref)` characters agree. Each word is examined once, and the counter increments exactly for the words satisfying the definition, so the final count is correct.

## Complexity

- **Time:** `O(n * L)` - `n` words times up to `L = len(pref)` character comparisons, at most `10^4` here.
- **Space:** `O(1)` beyond the input.

For large inputs, sorting the words once and binary-searching the prefix range, or storing them in a trie, would answer many queries faster; with `n <= 100` that machinery is pure overhead.

## Edge cases

- `pref` longer than a word: that word cannot match, and the length check prevents a bad slice comparison.
- `pref` equal to the whole word: counts as a prefix.
- No word starts with `pref`: returns 0, e.g. `pref = "code"` against `["leetcode", "win", "loops", "success"]`.
- Case is fixed to lowercase, so no case folding is needed.
- A word may contain `pref` later, e.g. `"pat"` contains `"at"` but does not start with it - only the anchored comparison counts.
