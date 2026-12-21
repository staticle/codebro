An abbreviation replaces some non-overlapping, non-adjacent runs of letters with their lengths; every position is either kept as a letter or belongs to exactly one replaced run. We must enumerate all possibilities for a word of up to 15 letters. The naive trap is choosing arbitrary substrings and formatting afterwards: adjacent or overlapping choices produce strings like `"23"` or `"22de"`, and different choices collapse to the same abbreviation, so you get invalid or duplicate output. The right mental model is per position: keep it, or start a run of some length here.

## Approach

Let `dfs(i)` return every abbreviation of the suffix `word[i:]`. At position `i`:

- Keep `word[i]`: prepend it to every abbreviation from `dfs(i+1)`.
- Start a replaced run of length `j - i` for each `j` from `i+1` to `n`: the run contributes `str(j - i)`. If `j < n`, the next letter `word[j]` is forced to stay a letter - otherwise two runs would be adjacent - and the rest is any abbreviation from `dfs(j+1)`. If `j == n`, the run reaches the end and nothing follows it.

The base case `i == n` returns `[""]`: the empty suffix has one abbreviation.

```text
dfs(i):
    if i == n: return [""]
    ans = []
    for s in dfs(i+1):
        ans.append(word[i] + s)
    for j in i+1 .. n:
        for s in dfs(j+1):
            ans.append(str(j - i) + (word[j] if j < n else "") + s)
    return ans
```

Every abbreviation is uniquely described by its runs - each kept position is a letter, each run is a maximal block of replaced positions with a start and a length. The recursion branches over exactly that decision at the leftmost undecided position, forces a letter after a run so runs stay maximal and non-adjacent, and recurses on the untouched suffix. Induction on `n - i` shows `dfs(i)` returns exactly the set of abbreviations of `word[i:]`, so `dfs(0)` is the answer.

## Complexity

- **Time:** `O(n * 2^n)` - there are `2^n` abbreviations and constructing each string costs up to `O(n)` concatenation work; the recursion has one node per decision path.
- **Space:** `O(n * 2^n)` for the returned strings, plus `O(n)` recursion depth.

## Edge cases

- `word = "a"`: `["1", "a"]`.
- Repeated letters: decisions are about positions, not characters, so `"aa"` yields `["2", "1a", "a1", "aa"]`.
- Full abbreviation: the run `j = n` starting at `i = 0` produces `str(n)`.
- `n = 15`: the output is 32768 strings; that exponential size is intended, not a bug.
