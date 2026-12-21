Given `s` and `k`, find the longest substring in which every character occurs at least `k` times. The constraint that matters is that the condition is about all characters of the chosen substring - a single under-represented character disqualifies it. The naive traps are enumerating all $O(n^2)$ substrings, or using a plain sliding window: "every count at least $k$" is not monotone under shrinking in the way "at most $k$ distinct" windows are, so the usual two-pointer argument does not apply. The observation that does apply is that a character occurring fewer than `k` times in a range can never appear in a valid substring of that range.

## Approach

Divide and conquer on a range `[l, r]`:

- Count characters in `s[l..r]`.
- If no character occurs fewer than `k` times, the entire range qualifies - return `r - l + 1`.
- Otherwise pick such a character `split` (count between 1 and `k-1`).
- No valid substring of this range can contain `split`, so split the range at every occurrence of it into maximal pieces.
- Recurse on each piece and return the largest result.

```text
dfs(l, r):
    cnt = frequency of each letter in s[l..r]
    split = any letter with 0 < cnt[letter] < k
    if split is none: return r - l + 1
    ans = 0
    for each maximal segment [i, j] with no split:
        ans = max(ans, dfs(i, j))
    return ans
return dfs(0, len(s) - 1)
```

Correctness: any substring containing `split` has at most as many copies of it as the whole range, which is less than `k`, so it is invalid. Therefore every valid substring lies entirely inside one of the `split`-free segments, and recursing on all of them considers all candidates. When no character is under-represented, the whole range is valid and is the longest substring of it, so returning its length is optimal. The base cases (empty or single-character segments) fall out of the same rule: a single character with count below `k` is itself the split and produces no non-empty segment.

## Complexity

- **Time:** $O(26n) = O(n)$ - each level of recursion processes disjoint ranges totaling at most $n$, and along any path a distinct letter is eliminated each time (the split letter never reappears in the children), so depth is at most 26.
- **Space:** $O(26)$ - the recursion depth plus one frequency table per level.

## Edge cases

- `k = 1`: every substring qualifies, including the whole string.
- All characters distinct with `k = 2`: every range eventually splits into single characters and returns `0`.
- `s = "aaabb", k = 3`: returns `3` (`"aaa"`).
- `s = "ababbc", k = 2`: returns `5` (`"ababb"`).
- A character with exactly `k` occurrences is fine; only strictly fewer splits.
- Single character `s`, `k = 1`: returns `1`; with `k = 2`: returns `0`.
