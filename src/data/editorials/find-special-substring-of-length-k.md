Given a string `s` and an integer `k`, decide whether some substring of length exactly `k` consists of a single repeated character and is flanked - wherever a neighbor exists - by different characters. With $n \le 100$ a brute force is acceptable, but the trap is checking every length-`k` window and re-inspecting its boundaries, which is $O(nk)$ and easy to get wrong at the ends of the string. The structure is simpler than the windows suggest.

## The key observation

A valid substring cannot be extended in either direction: its left neighbor, if any, differs, and so does its right neighbor. That is exactly the definition of a maximal run of equal characters. So the answer is `true` iff some maximal run has length exactly `k`, and each run can be tested once.

## Approach

- Scan `s` from left to right with two indices.
- `l` starts a run; advance `r` while `s[r] == s[l]`.
- The run is `[l, r)` with length `r - l`. If it equals `k`, return `true`.
- Otherwise jump `l` to `r` and process the next run.

```text
l = 0
while l < n:
    r = l
    while r < n and s[r] == s[l]:
        r += 1
    if r - l == k:
        return true
    l = r
return false
```

The scan visits every maximal run exactly once and tests its length, so it reports `true` iff a run of length `k` exists. By the observation, that is precisely when a special substring exists: a special substring is contained in one run and, being maximal on both sides, must be that whole run - and conversely a run of length `k` satisfies all three conditions. Runs partition the string, so no candidate is missed and nothing outside a run is considered.

## Complexity

- **Time:** $O(n)$ - `l` and `r` only move forward and each character is examined once.
- **Space:** $O(1)$ - two indices and a length.

## Edge cases

- `k == n`: true only when the whole string is one character.
- A run longer than `k`, e.g. `"aaaa"` with `k = 2`: false - any length-2 window inside it has an equal neighbor.
- Several runs, e.g. `"aaabaaa"` with `k = 3`: true, the first run has length 3.
- `k == 1`: true iff some character differs from both neighbors, or the string has length 1 - `"abc"` is true, `"aaa"` is false.
- A run of length `k` at either end: only one neighbor exists, and it differs, so it still counts.
