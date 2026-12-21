Given a string `s` and a dictionary of up to 1000 words, return the longest dictionary word that is a subsequence of `s`, breaking ties lexicographically (smallest), or `""` if none. Generating subsequences of `s` is hopeless (exponential), but checking one candidate word against `s` is a simple linear scan, so the reference just tests every dictionary word. The traps are the tie-break direction and forgetting that a word longer than `s` can never match.

## Approach

Write a helper `check(t, s)` that decides whether `t` is a subsequence of `s` with two pointers: `j` walks `s`, `i` walks `t`, advancing `i` whenever the characters match. `t` fits iff `i` reaches `len(t)`.

Then keep the best word `ans` (starting empty) and for each `t` in the dictionary:

- If `t` is not a subsequence of `s`, ignore it.
- If it is, replace `ans` when `len(t) > len(ans)`, or when the lengths are equal and `t < ans` lexicographically.

```text
check(t, s):
    i = 0
    for j in 0..len(s)-1:
        if i < len(t) and t[i] == s[j]:
            i += 1
    return i == len(t)

ans = ""
for t in dictionary:
    if check(t, s) and (len(t) > len(ans) or (len(t) == len(ans) and t < ans)):
        ans = t
return ans
```

Correctness: the greedy subsequence check is exact - matching the earliest possible character of `s` always leaves the most room for the remainder, so if any embedding of `t` exists the greedy one succeeds. The update rule maintains the invariant that `ans` is the best feasible word seen so far under the key (length descending, lexicographic order ascending): a longer word always wins, and among equal lengths the smaller string wins. Since every feasible word is considered once, the final `ans` is the required answer, and it stays `""` when nothing matches.

## Complexity

- **Time:** `O(|s| * d + total length of dictionary words)`, where `d` is the dictionary size - each check scans `s` once. With both sizes at 1000 this is about a million character comparisons.
- **Space:** `O(1)` extra beyond the input and output.

## Edge cases

- No dictionary word is a subsequence: `""`.
- A word longer than `s`: fails the check immediately, since the pointer can never consume it all.
- Ties in length, e.g. `s = "abc"` with `["ab","ac"]`: `"ab"` wins lexicographically.
- Repeated letters in `s`, e.g. `"aabbcc"`: still matched greedily.
- Exact match `t == s` is valid - a string is a subsequence of itself.
- Words containing characters absent from `s` are rejected naturally.
