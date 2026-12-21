A beautiful substring contains exactly `k` ones; among those we want the shortest, and among equally short ones the lexicographically smallest. With `s.length <= 100` there are only about 5000 substrings, so the reference simply enumerates every substring and keeps the best - an `O(n^3)` brute force that is entirely appropriate at this size. The trap is the tie-break: length dominates lexicographic order, so a longer string is never chosen even if it starts with more zeros, and `t < ans` is only meaningful among equal-length strings, which is exactly when the code applies it.

## The key observation

A substring with exactly `k` ones is bounded by its first and last one: trimming a leading or trailing zero keeps the same ones and only makes it shorter. So the optimum has no such zero, but enumerating all substrings already includes it, so the simplest correct filter is enough. Starting `j` at `i + k` is a safe shortcut: fewer than `k` characters can never contain `k` ones, since every character contributes at most one.

## Approach

- `ans = ""`.
- For every start `i`, for every end `j` from `i + k` to `n`:
  - take `t = s[i:j]`;
  - if `t.count("1") == k` and it is better than `ans` - `ans` is empty, or `len(t) < len(ans)`, or the lengths are equal and `t < ans` - replace `ans`.
- Return `ans`.

```text
ans = ""
for i in 0 .. n-1:
    for j in i+k .. n:
        t = s[i:j]
        if t.count("1") == k:
            if ans == "" or len(t) < len(ans) or (len(t) == len(ans) and t < ans):
                ans = t
return ans
```

The loop examines every substring that could be beautiful, so the optimum is among the candidates. The replacement rule keeps `ans` as the minimum under the ordering "shorter first, then lexicographically smaller", which is precisely the problem's requirement - and that ordering is total on strings, so the final `ans` is the unique best. If no substring ever matches, `ans` remains empty as required. The lexicographic comparison is only reached when lengths are equal, so we never compare strings of different lengths where the result would be meaningless for the tie-break.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` substrings, each counted in `O(n)`. For `n = 100` this is about 10^6 character operations.
- **Space:** `O(n)` for the current substring and the answer.

## Edge cases

- Fewer than `k` ones in `s`: returns `""`.
- `k = 1` with several single `"1"`s: the shortest is `"1"`, and all are equal.
- `k` equal to the total number of ones: the whole `s` may not be shortest if leading or trailing zeros exist - the trimmed substring wins.
- Ties in length: the lexicographically smaller one wins.
- Leading zeros: they make a string lexicographically smaller, but only among strings of the same length, so they matter only after the length is fixed.
- `k` larger than the length of `s`: the inner loop never runs, returns `""`.
